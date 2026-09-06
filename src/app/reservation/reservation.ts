import { Component, signal } from '@angular/core'
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms'
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router'
import { v4 as uuidv4 } from 'uuid'
import { ToyModel } from '../../models/toy.model'
import { ToyService } from '../../services/toy.service'
import { UserService } from '../../services/user.service'
import { Utils } from '../utils'

@Component({
  selector: 'app-reservation',
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './reservation.html',
  styleUrl: './reservation.css'
})
export class Reservation {
  protected toy = signal<ToyModel | null>(null)
  protected form: FormGroup

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private formBuilder: FormBuilder,
    private utils: Utils
  ) {
    this.form = this.formBuilder.group({
      quantity: [1, [
        Validators.required,
        Validators.min(1),
        Validators.max(10)
      ]]
    })

    this.route.params.subscribe(params => {
      if (!params['path'])
        return

      const permalink = params['path']

      if (!UserService.hasAuth()) {
        localStorage.setItem(
          UserService.TO_KEY,
          `/toy/${permalink}/reservation`
        )
        this.router.navigateByUrl('/login')
        return
      }

      ToyService.getToyByPermalink(permalink)
        .then(response => {
          this.toy.set(response.data)
        })
        .catch(() => {
          this.utils.showAlert('Igračka nije pronađena.')
          this.router.navigateByUrl('/')
        })
    })
  }

  protected getTotalPrice() {
    if (!this.toy())
      return 0

    const quantity = Number(this.form.value.quantity) || 0
    return this.toy()!.price * quantity
  }

  protected getImageUrl(imageUrl: string) {
    return ToyService.getImageUrl(imageUrl)
  }

  protected onSubmit() {
    if (!this.form.valid) {
      this.form.markAllAsTouched()
      this.utils.showAlert('Količina mora biti između 1 i 10.')
      return
    }

    if (!this.toy()) {
      this.utils.showAlert('Igračka još nije učitana.')
      return
    }

    const toy = this.toy()!
    const quantity = Number(this.form.value.quantity)

    UserService.createReservation({
      reservationId: uuidv4(),
      toyId: toy.toyId,
      toyPermalink: toy.permalink,
      toyName: toy.name,
      toyDescription: toy.description,
      imageUrl: toy.imageUrl,
      ageGroup: toy.ageGroup.name,
      targetGroup: toy.targetGroup,
      productionDate: toy.productionDate,
      price: toy.price,
      quantity: quantity,
      totalPrice: toy.price * quantity,
      reservationDate: new Date().toISOString(),
      status: 'reserved'
    })

    this.utils.showAlert('Igračka je dodata u korpu rezervacija.')
    this.router.navigateByUrl('/cart')
  }
}