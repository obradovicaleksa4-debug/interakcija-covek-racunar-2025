import { Component } from '@angular/core'
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms'
import { Router, RouterLink } from '@angular/router'
import { UserService } from '../../services/user.service'
import { Utils } from '../utils'

@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.css'
})
export class Signup {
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
      ]],
      confirmPassword: ['', Validators.required]
    })
  }

  protected onSubmit() {
    if (!this.form.valid) {
      this.form.markAllAsTouched()
      this.utils.showAlert('Popunite pravilno sva obavezna polja.')
      return
    }

    if (
      this.form.value.password !==
      this.form.value.confirmPassword
    ) {
      this.utils.showAlert('Lozinke se ne podudaraju.')
      return
    }

    const registered = UserService.register({
      firstName: this.form.value.firstName.trim(),
      lastName: this.form.value.lastName.trim(),
      email: this.form.value.email.trim().toLowerCase(),
      phone: this.form.value.phone.trim(),
      address: this.form.value.address.trim(),
      password: this.form.value.password,
      data: []
    })

    if (!registered) {
      this.utils.showAlert(
        'Korisnik sa ovom email adresom već postoji.'
      )
      return
    }

    this.utils.showAlert('Registracija je uspešna.')
    this.router.navigateByUrl('/login')
  }
}