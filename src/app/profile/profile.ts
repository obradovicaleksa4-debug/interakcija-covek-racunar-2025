import { Component, signal } from '@angular/core'
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms'
import { Router } from '@angular/router'
import { UserModel } from '../../models/user.model'
import { UserService } from '../../services/user.service'
import { Utils } from '../utils'

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile {
  protected activeUser = signal<UserModel | null>(null)
  protected editing = signal(false)
  protected form: FormGroup

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private utils: Utils
  ) {
    this.form = this.formBuilder.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      phone: ['', Validators.required],
      address: ['', Validators.required],
      password: ['', [
        Validators.required,
        Validators.minLength(6)
      ]]
    })

    if (!UserService.hasAuth()) {
      localStorage.setItem(UserService.TO_KEY, '/profile')
      this.router.navigateByUrl('/login')
      return
    }

    this.loadUser()
  }

  protected loadUser() {
    const user = UserService.getActiveUser()
    this.activeUser.set(user)

    this.form.patchValue({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      address: user.address,
      password: user.password
    })
  }

  protected startEditing() {
    this.editing.set(true)
  }

  protected cancelEditing() {
    this.loadUser()
    this.editing.set(false)
  }

  protected saveProfile() {
    if (!this.form.valid) {
      this.form.markAllAsTouched()
      this.utils.showAlert('Proverite unete podatke.')
      return
    }

    const updated = UserService.updateProfile({
      firstName: this.form.value.firstName.trim(),
      lastName: this.form.value.lastName.trim(),
      email: this.form.value.email.trim().toLowerCase(),
      phone: this.form.value.phone.trim(),
      address: this.form.value.address.trim(),
      password: this.form.value.password,
      data: this.activeUser()!.data
    })

    if (!updated) {
      this.utils.showAlert(
        'Nije moguće sačuvati profil. Email adresa je možda zauzeta.'
      )
      return
    }

    this.loadUser()
    this.editing.set(false)
    this.utils.showAlert('Podaci profila su uspešno sačuvani.')
  }

  protected getReservationCount() {
    return this.activeUser()?.data.length || 0
  }

  protected getActiveReservationCount() {
    return this.activeUser()?.data.filter(
      reservation => reservation.status === 'reserved'
    ).length || 0
  }
}