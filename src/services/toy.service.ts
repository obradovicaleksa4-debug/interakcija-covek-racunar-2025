import axios from "axios"
import { ToyModel } from "../models/toy.model"
import { TypeModel } from "../models/type.model"
import { AgeGroupModel } from "../models/age-group.model"

const client = axios.create({
  baseURL: 'https://toy.pequla.com/api',
  headers: {
    'Accept': 'application/json',
    'X-Name': 'ICR/2025'
  }
})

export class ToyService {
  static async getToys() {
    return client.get<ToyModel[]>('/toy')
  }

  static async getToyById(id: number) {
    return client.get<ToyModel>(`/toy/${id}`)
  }

  static async getToyByPermalink(permalink: string) {
    return client.get<ToyModel>(`/toy/permalink/${permalink}`)
  }

  static async getToysByIds(ids: number[]) {
    return client.post<ToyModel[]>('/toy/list', ids)
  }

  static async getTypes() {
    return client.get<TypeModel[]>('/type')
  }

  static async getAgeGroups() {
    return client.get<AgeGroupModel[]>('/age-group')
  }

  static getImageUrl(imageUrl: string) {
    return `https://toy.pequla.com${imageUrl}`
  }
}