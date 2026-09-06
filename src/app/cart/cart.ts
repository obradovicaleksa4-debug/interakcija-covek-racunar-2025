import { Component, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { Router, RouterLink } from '@angular/router'
import { ReservationModel } from '../../models/reservation.model'
import { UserModel } from '../../models/user.model'
import { ToyService } from '../../services/toy.service'
import { UserService } from '../../services/user.service'
import { Utils } from '../utils'

@Component({
  selector: 'app-cart',
  imports: [FormsModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class Cart {
  protected activeUser = signal<UserModel | null>(null)

  protected statusMap = {
    reserved: 'Rezervisano',
    arrived: 'Pristiglo',
    canceled: 'Otkazano'
  }

  protected reviewData: {
    [reservationId: string]: {
      rating: number
      review: string
    }
  } = {}

  constructor(
    private router: Router,
    private utils: Utils
  ) {
    if (!UserService.hasAuth()) {
      localStorage.setItem(UserService.TO_KEY, '/cart')
      this.router.navigateByUrl('/login')
      return
    }

    this.loadUser()
  }

  protected loadUser() {
    const user = UserService.getActiveUser()
    this.activeUser.set(user)

    for (let reservation of user.data) {
      this.reviewData[reservation.reservationId] = {
        rating: reservation.rating || 5,
        review: reservation.review || ''
      }
    }
  }

  protected increaseQuantity(reservation: ReservationModel) {
    if (reservation.quantity >= 10)
      return

    UserService.updateReservationQuantity(
      reservation.reservationId,
      reservation.quantity + 1
    )

    this.loadUser()
  }

  protected decreaseQuantity(reservation: ReservationModel) {
    if (reservation.quantity <= 1)
      return

    UserService.updateReservationQuantity(
      reservation.reservationId,
      reservation.quantity - 1
    )

    this.loadUser()
  }

  protected cancel(reservation: ReservationModel) {
    this.utils.showDialog(
      `Da li želite da otkažete rezervaciju za ${reservation.toyName}?`,
      () => {
        UserService.updateReservationStatus(
          reservation.reservationId,
          'canceled'
        )
        this.loadUser()
      },
      'Otkaži rezervaciju',
      'Odustani'
    )
  }

  protected markAsArrived(reservation: ReservationModel) {
    this.utils.showDialog(
      `Označiti igračku ${reservation.toyName} kao pristiglu?`,
      () => {
        UserService.updateReservationStatus(
          reservation.reservationId,
          'arrived'
        )
        this.loadUser()
      },
      'Označi kao pristiglo',
      'Odustani'
    )
  }

  protected deleteReservation(reservation: ReservationModel) {
    this.utils.showDialog(
      `Ukloniti igračku ${reservation.toyName} iz korpe?`,
      () => {
        UserService.deleteReservation(reservation.reservationId)
        this.loadUser()
      },
      'Ukloni',
      'Odustani'
    )
  }

  protected saveReview(reservation: ReservationModel) {
    const data = this.reviewData[reservation.reservationId]

    if (!data || data.rating < 1 || data.rating > 5) {
      this.utils.showAlert('Ocena mora biti između 1 i 5.')
      return
    }

    if (data.review.trim() === '') {
      this.utils.showAlert('Unesite tekst recenzije.')
      return
    }

    UserService.rateReservation(
      reservation.reservationId,
      data.rating,
      data.review.trim()
    )

    this.loadUser()
    this.utils.showAlert('Ocena i recenzija su sačuvane.')
  }

  protected getTotalPrice() {
    return UserService.getCartTotal()
  }

  protected getImageUrl(imageUrl: string) {
    return ToyService.getImageUrl(imageUrl)
  }
}