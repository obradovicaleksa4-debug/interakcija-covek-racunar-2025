import { ReservationModel } from "./reservation.model"

export interface UserModel {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  password: string
  data: ReservationModel[]
}