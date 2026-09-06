export interface ReservationModel {
  reservationId: string
  toyId: number
  toyPermalink: string
  toyName: string
  toyDescription: string
  imageUrl: string
  ageGroup: string
  targetGroup: string
  productionDate: string
  price: number
  quantity: number
  totalPrice: number
  reservationDate: string
  status: 'reserved' | 'arrived' | 'canceled'
  rating?: number
  review?: string
}