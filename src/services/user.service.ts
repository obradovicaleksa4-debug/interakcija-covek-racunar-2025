import { ReservationModel } from "../models/reservation.model"
import { UserModel } from "../models/user.model"

export class UserService {
  public static USERS_KEY = 'toy_store_users'
  public static ACTIVE_KEY = 'toy_store_active'
  public static TO_KEY = 'toy_store_to'

  static getUsers(): UserModel[] {
    if (!localStorage.getItem(this.USERS_KEY)) {
      localStorage.setItem(this.USERS_KEY, JSON.stringify([
        {
          firstName: 'Example',
          lastName: 'User',
          email: 'user@example.com',
          phone: '+381691234567',
          address: 'Beograd, Srbija',
          password: 'user123',
          data: []
        }
      ]))
    }

    return JSON.parse(localStorage.getItem(this.USERS_KEY)!)
  }

  private static saveUsers(users: UserModel[]) {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users))
  }

  static findUserByEmail(email: string) {
    const users = this.getUsers()
    const selectedUser = users.find(u => u.email === email)

    if (!selectedUser)
      throw new Error('USER_NOT_FOUND')

    return selectedUser
  }

  static login(email: string, password: string) {
    try {
      const user = this.findUserByEmail(email)

      if (user.password === password) {
        localStorage.setItem(this.ACTIVE_KEY, user.email)
        return true
      }

      return false
    } catch {
      return false
    }
  }

  static register(user: UserModel) {
    const users = this.getUsers()

    if (users.find(u => u.email === user.email))
      return false

    users.push(user)
    this.saveUsers(users)
    return true
  }

  static hasAuth() {
    return localStorage.getItem(this.ACTIVE_KEY) !== null
  }

  static getActiveUser() {
    if (!this.hasAuth())
      throw new Error('USER_NOT_LOGGED_IN')

    return this.findUserByEmail(localStorage.getItem(this.ACTIVE_KEY)!)
  }

  static updateProfile(updatedUser: UserModel) {
    const currentEmail = localStorage.getItem(this.ACTIVE_KEY)

    if (!currentEmail)
      return false

    const users = this.getUsers()
    const index = users.findIndex(u => u.email === currentEmail)

    if (index === -1)
      return false

    const emailTaken = users.find(
      (u, i) => u.email === updatedUser.email && i !== index
    )

    if (emailTaken)
      return false

    updatedUser.data = users[index].data
    users[index] = updatedUser

    this.saveUsers(users)
    localStorage.setItem(this.ACTIVE_KEY, updatedUser.email)
    return true
  }

  static logout() {
    localStorage.removeItem(this.ACTIVE_KEY)
  }

  static createReservation(reservation: ReservationModel) {
    const currentEmail = localStorage.getItem(this.ACTIVE_KEY)
    const users = this.getUsers()

    for (let user of users) {
      if (user.email === currentEmail) {
        user.data.push(reservation)
      }
    }

    this.saveUsers(users)
  }

  static updateReservationQuantity(reservationId: string, quantity: number) {
    const user = this.getActiveUser()
    const users = this.getUsers()

    for (let currentUser of users) {
      if (currentUser.email === user.email) {
        for (let reservation of currentUser.data) {
          if (
            reservation.reservationId === reservationId &&
            reservation.status === 'reserved'
          ) {
            reservation.quantity = quantity
            reservation.totalPrice = reservation.price * quantity
          }
        }
      }
    }

    this.saveUsers(users)
  }

  static updateReservationStatus(
    reservationId: string,
    status: 'reserved' | 'arrived' | 'canceled'
  ) {
    const user = this.getActiveUser()
    const users = this.getUsers()

    for (let currentUser of users) {
      if (currentUser.email === user.email) {
        for (let reservation of currentUser.data) {
          if (reservation.reservationId === reservationId) {
            reservation.status = status
          }
        }
      }
    }

    this.saveUsers(users)
  }

  static deleteReservation(reservationId: string) {
    const user = this.getActiveUser()
    const users = this.getUsers()

    for (let currentUser of users) {
      if (currentUser.email === user.email) {
        currentUser.data = currentUser.data.filter(reservation => {
          return !(
            reservation.reservationId === reservationId &&
            reservation.status === 'arrived'
          )
        })
      }
    }

    this.saveUsers(users)
  }

  static rateReservation(
    reservationId: string,
    rating: number,
    review: string
  ) {
    const user = this.getActiveUser()
    const users = this.getUsers()

    for (let currentUser of users) {
      if (currentUser.email === user.email) {
        for (let reservation of currentUser.data) {
          if (
            reservation.reservationId === reservationId &&
            reservation.status === 'arrived'
          ) {
            reservation.rating = rating
            reservation.review = review
          }
        }
      }
    }

    this.saveUsers(users)
  }

  static getCartTotal() {
    return this.getActiveUser().data
      .filter(reservation => reservation.status === 'reserved')
      .reduce((total, reservation) => total + reservation.totalPrice, 0)
  }

  static getToyReviews(toyId: number) {
    const reviews = []

    for (let user of this.getUsers()) {
      for (let reservation of user.data) {
        if (
          reservation.toyId === toyId &&
          reservation.status === 'arrived' &&
          reservation.rating
        ) {
          reviews.push({
            user: `${user.firstName} ${user.lastName}`,
            rating: reservation.rating,
            text: reservation.review
          })
        }
      }
    }

    return reviews
  }
}