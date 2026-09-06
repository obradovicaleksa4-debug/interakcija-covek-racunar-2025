from typing import Any, Text, Dict, List, Optional
import unicodedata

import requests
from rasa_sdk import Action, Tracker
from rasa_sdk.executor import CollectingDispatcher
from rasa_sdk.events import SlotSet


API_URL = "https://toy.pequla.com/api"

HEADERS = {
    "Accept": "application/json",
    "X-Name": "ICR/2025"
}


def normalize(text: str) -> str:
    return (
        unicodedata.normalize("NFKD", text)
        .encode("ascii", "ignore")
        .decode("utf-8")
        .lower()
        .strip()
    )


def api_get(path: str, params: Optional[Dict[str, Any]] = None) -> Any:
    response = requests.get(
        f"{API_URL}{path}",
        params=params,
        headers=HEADERS,
        timeout=15
    )

    response.raise_for_status()
    return response.json()


def search_toys(criteria: str) -> List[Dict[str, Any]]:
    toys = api_get("/toy", {"search": criteria})

    if toys:
        return toys

    all_toys = api_get("/toy")
    normalized_criteria = normalize(criteria)
    matched: List[Dict[str, Any]] = []

    for toy in all_toys:
        searchable_values = [
            toy.get("name", ""),
            toy.get("description", ""),
            toy.get("targetGroup", ""),
            toy.get("type", {}).get("name", ""),
            toy.get("ageGroup", {}).get("name", "")
        ]

        searchable_text = " ".join(
            normalize(str(value)) for value in searchable_values
        )

        if normalized_criteria in searchable_text:
            matched.append(toy)

    return matched


class ActionLatestToys(Action):

    def name(self) -> Text:
        return "action_latest_toys"

    def run(
        self,
        dispatcher: CollectingDispatcher,
        tracker: Tracker,
        domain: Dict[Text, Any]
    ) -> List[Dict[Text, Any]]:

        try:
            toys = api_get("/toy")

            if len(toys) == 0:
                dispatcher.utter_message(
                    text="Trenutno nema dostupnih igračaka."
                )
                return []

            selected_toys = toys[-3:]

            dispatcher.utter_message(
                text="Izdvajam sledeće igračke za vas:",
                attachment={
                    "type": "toy_list",
                    "data": selected_toys
                }
            )

        except requests.RequestException:
            dispatcher.utter_message(
                text="Trenutno ne mogu da učitam igračke."
            )

        return []


class ActionSearchToys(Action):

    def name(self) -> Text:
        return "action_search_toys"

    def run(
        self,
        dispatcher: CollectingDispatcher,
        tracker: Tracker,
        domain: Dict[Text, Any]
    ) -> List[Dict[Text, Any]]:

        criteria = tracker.get_slot("search_criteria")

        if not criteria:
            dispatcher.utter_message(
                text="Napišite koju igračku želite da pronađete."
            )
            return []

        try:
            toys = search_toys(str(criteria))

            if len(toys) == 0:
                dispatcher.utter_message(
                    text=f"Nisam pronašao igračke za pojam: {criteria}."
                )
                return []

            dispatcher.utter_message(
                text=f"Rezultati pretrage za: {criteria}",
                attachment={
                    "type": "toy_list",
                    "data": toys
                }
            )

        except requests.RequestException:
            dispatcher.utter_message(
                text="Došlo je do greške prilikom pretrage igračaka."
            )

        return []


class ActionTypeList(Action):

    def name(self) -> Text:
        return "action_type_list"

    def run(
        self,
        dispatcher: CollectingDispatcher,
        tracker: Tracker,
        domain: Dict[Text, Any]
    ) -> List[Dict[Text, Any]]:

        try:
            toy_types = api_get("/type")

            dispatcher.utter_message(
                text="Dostupni tipovi igračaka su:",
                attachment={
                    "type": "type_list",
                    "data": toy_types
                }
            )

        except requests.RequestException:
            dispatcher.utter_message(
                text="Trenutno ne mogu da učitam tipove igračaka."
            )

        return []


class ActionAgeGroupList(Action):

    def name(self) -> Text:
        return "action_age_group_list"

    def run(
        self,
        dispatcher: CollectingDispatcher,
        tracker: Tracker,
        domain: Dict[Text, Any]
    ) -> List[Dict[Text, Any]]:

        try:
            age_groups = api_get("/age-group")

            dispatcher.utter_message(
                text="Dostupne uzrasne grupe su:",
                attachment={
                    "type": "age_group_list",
                    "data": age_groups
                }
            )

        except requests.RequestException:
            dispatcher.utter_message(
                text="Trenutno ne mogu da učitam uzrasne grupe."
            )

        return []


class ActionTargetGroupList(Action):

    def name(self) -> Text:
        return "action_target_group_list"

    def run(
        self,
        dispatcher: CollectingDispatcher,
        tracker: Tracker,
        domain: Dict[Text, Any]
    ) -> List[Dict[Text, Any]]:

        try:
            toys = api_get("/toy")
            target_groups = []

            for toy in toys:
                target_group = toy.get("targetGroup")

                if (
                    target_group
                    and not any(
                        group["name"] == target_group
                        for group in target_groups
                    )
                ):
                    target_groups.append({
                        "name": target_group
                    })

            dispatcher.utter_message(
                text="Dostupne ciljne grupe su:",
                attachment={
                    "type": "target_group_list",
                    "data": target_groups
                }
            )

        except requests.RequestException:
            dispatcher.utter_message(
                text="Trenutno ne mogu da učitam ciljne grupe."
            )

        return []


class ActionExtractToy(Action):

    def name(self) -> Text:
        return "action_extract_toy"

    def run(
        self,
        dispatcher: CollectingDispatcher,
        tracker: Tracker,
        domain: Dict[Text, Any]
    ) -> List[Dict[Text, Any]]:

        criteria = tracker.get_slot("toy_criteria")

        if not criteria:
            dispatcher.utter_message(
                text="Niste naveli koju igračku želite."
            )
            return []

        try:
            toys = search_toys(str(criteria))

            if len(toys) == 0:
                dispatcher.utter_message(
                    text=f"Nisam pronašao igračku: {criteria}."
                )
                return []

            selected_toy = toys[0]

            dispatcher.utter_message(
                text=f"Izabrana igračka: {selected_toy['name']}"
            )

            return [
                SlotSet("toy_id", str(selected_toy["toyId"])),
                SlotSet("toy_permalink", selected_toy["permalink"]),
                SlotSet("toy_name", selected_toy["name"]),
                SlotSet("toy_price", str(selected_toy["price"])),
                SlotSet(
                    "toy_image_url",
                    selected_toy.get("imageUrl", "")
                )
            ]

        except requests.RequestException:
            dispatcher.utter_message(
                text="Došlo je do greške prilikom izbora igračke."
            )

        return []


class ActionSelectQuantity(Action):

    def name(self) -> Text:
        return "action_select_quantity"

    def run(
        self,
        dispatcher: CollectingDispatcher,
        tracker: Tracker,
        domain: Dict[Text, Any]
    ) -> List[Dict[Text, Any]]:

        criteria = tracker.get_slot("count_criteria")

        if not criteria:
            dispatcher.utter_message(
                text="Niste uneli količinu."
            )
            return []

        try:
            quantity = int(criteria)

            if quantity < 1 or quantity > 10:
                dispatcher.utter_message(
                    text="Količina mora biti između 1 i 10."
                )
                return []

            dispatcher.utter_message(
                text=f"Izabrana količina: {quantity}"
            )

            return [
                SlotSet("reservation_quantity", str(quantity))
            ]

        except ValueError:
            dispatcher.utter_message(
                text="Količina mora biti ceo broj."
            )
            return []


class ActionListReservation(Action):

    def name(self) -> Text:
        return "action_list_reservation"

    def run(
        self,
        dispatcher: CollectingDispatcher,
        tracker: Tracker,
        domain: Dict[Text, Any]
    ) -> List[Dict[Text, Any]]:

        toy_name = tracker.get_slot("toy_name")
        toy_price = tracker.get_slot("toy_price")
        quantity = tracker.get_slot("reservation_quantity")

        if not toy_name or not toy_price or not quantity:
            dispatcher.utter_message(
                text="Podaci rezervacije nisu kompletni."
            )
            return []

        total_price = float(toy_price) * int(quantity)

        reservation_details = [
            f"Igračka: {toy_name}",
            f"Cena po komadu: {toy_price} RSD",
            f"Količina: {quantity}",
            f"Ukupna cena: {total_price:.2f} RSD"
        ]

        dispatcher.utter_message(
            text="Pregled vaše rezervacije:",
            attachment={
                "type": "simple_list",
                "data": reservation_details
            }
        )

        return []


class ActionCreateReservation(Action):

    def name(self) -> Text:
        return "action_create_reservation"

    def run(
        self,
        dispatcher: CollectingDispatcher,
        tracker: Tracker,
        domain: Dict[Text, Any]
    ) -> List[Dict[Text, Any]]:

        permalink = tracker.get_slot("toy_permalink")
        quantity = tracker.get_slot("reservation_quantity")

        if not permalink or not quantity:
            dispatcher.utter_message(
                text="Rezervacija ne može biti napravljena jer nedostaju podaci."
            )
            return []

        dispatcher.utter_message(
            text="Otvaram stranicu za završetak rezervacije.",
            attachment={
                "type": "create_reservation",
                "data": {
                    "permalink": permalink,
                    "quantity": quantity
                }
            }
        )

        return []