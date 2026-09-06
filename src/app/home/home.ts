import { Component, signal } from '@angular/core'
import { FormsModule } from '@angular/forms'
import { RouterLink } from '@angular/router'
import { ToyModel } from '../../models/toy.model'
import { TypeModel } from '../../models/type.model'
import { AgeGroupModel } from '../../models/age-group.model'
import { ToyService } from '../../services/toy.service'
import { UserService } from '../../services/user.service'
import { Utils } from '../utils'

@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  protected toys = signal<ToyModel[]>([])
  protected filteredToys = signal<ToyModel[]>([])
  protected types = signal<TypeModel[]>([])
  protected ageGroups = signal<AgeGroupModel[]>([])
  protected loading = signal(true)

  protected search = ''
  protected selectedType = 0
  protected selectedAgeGroup = 0
  protected selectedTargetGroup = ''
  protected productionDate = ''
  protected minPrice: number | null = null
  protected maxPrice: number | null = null
  protected minimumRating = 0

  constructor(private utils: Utils) {
    this.loadData()
  }

  protected loadData() {
    Promise.all([
      ToyService.getToys(),
      ToyService.getTypes(),
      ToyService.getAgeGroups()
    ])
      .then(([toysResponse, typesResponse, ageGroupsResponse]) => {
        this.toys.set(toysResponse.data)
        this.filteredToys.set(toysResponse.data)
        this.types.set(typesResponse.data)
        this.ageGroups.set(ageGroupsResponse.data)
      })
      .catch(() => {
        this.utils.showAlert('Podaci o igračkama trenutno nisu dostupni.')
      })
      .finally(() => {
        this.loading.set(false)
      })
  }

  protected applyFilters() {
    const searchValue = this.search.trim().toLowerCase()

    const result = this.toys().filter(toy => {
      const reviews = UserService.getToyReviews(toy.toyId)

      const matchesSearch =
        searchValue === '' ||
        toy.name.toLowerCase().includes(searchValue) ||
        toy.description.toLowerCase().includes(searchValue) ||
        toy.type.name.toLowerCase().includes(searchValue) ||
        toy.ageGroup.name.toLowerCase().includes(searchValue) ||
        toy.targetGroup.toLowerCase().includes(searchValue) ||
        reviews.some(review =>
          String(review.text ?? '').toLowerCase().includes(searchValue)
        )

      const matchesType =
        this.selectedType === 0 ||
        toy.type.typeId === this.selectedType

      const matchesAgeGroup =
        this.selectedAgeGroup === 0 ||
        toy.ageGroup.ageGroupId === this.selectedAgeGroup

      const matchesTargetGroup =
        this.selectedTargetGroup === '' ||
        toy.targetGroup === this.selectedTargetGroup

      const matchesProductionDate =
        this.productionDate === '' ||
        toy.productionDate.startsWith(this.productionDate)

      const matchesMinPrice =
        this.minPrice === null ||
        toy.price >= this.minPrice

      const matchesMaxPrice =
        this.maxPrice === null ||
        toy.price <= this.maxPrice

      const matchesRating =
        this.minimumRating === 0 ||
        this.getAverageRating(toy.toyId) >= this.minimumRating

      return (
        matchesSearch &&
        matchesType &&
        matchesAgeGroup &&
        matchesTargetGroup &&
        matchesProductionDate &&
        matchesMinPrice &&
        matchesMaxPrice &&
        matchesRating
      )
    })

    this.filteredToys.set(result)
  }

  protected resetFilters() {
    this.search = ''
    this.selectedType = 0
    this.selectedAgeGroup = 0
    this.selectedTargetGroup = ''
    this.productionDate = ''
    this.minPrice = null
    this.maxPrice = null
    this.minimumRating = 0
    this.filteredToys.set(this.toys())
  }

  protected getAverageRating(toyId: number) {
    const reviews = UserService.getToyReviews(toyId)

    if (reviews.length === 0)
      return 0

    const total = reviews.reduce(
      (sum, review) => sum + review.rating,
      0
    )

    return total / reviews.length
  }

  protected getImageUrl(imageUrl: string) {
    return ToyService.getImageUrl(imageUrl)
  }
}