import { Component, signal } from '@angular/core'
import { ActivatedRoute, RouterLink } from '@angular/router'
import { ToyModel } from '../../models/toy.model'
import { ToyService } from '../../services/toy.service'
import { UserService } from '../../services/user.service'
import { Utils } from '../utils'

@Component({
  selector: 'app-details',
  imports: [RouterLink],
  templateUrl: './details.html',
  styleUrl: './details.css'
})
export class Details {
  protected toy = signal<ToyModel | null>(null)
  protected reviews = signal<any[]>([])

  constructor(
    private route: ActivatedRoute,
    private utils: Utils
  ) {
    this.route.params.subscribe(params => {
      if (params['path']) {
        ToyService.getToyByPermalink(params['path'])
          .then(response => {
            this.toy.set(response.data)
            this.reviews.set(
              UserService.getToyReviews(response.data.toyId)
            )
          })
          .catch(() => {
            this.utils.showAlert('Igračka nije pronađena.')
          })
      }
    })
  }

  protected getImageUrl(imageUrl: string) {
    return ToyService.getImageUrl(imageUrl)
  }

  protected getAverageRating() {
    if (this.reviews().length === 0)
      return 0

    const total = this.reviews().reduce(
      (sum, review) => sum + review.rating,
      0
    )

    return total / this.reviews().length
  }
}