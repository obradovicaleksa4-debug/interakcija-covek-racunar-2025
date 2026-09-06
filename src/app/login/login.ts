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
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  protected form: FormGroup

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private utils: Utils
  ) {
    this.form = this.formBuilder.group({
      email: ['user@example.com', [
        Validators.required,
        Validators.email
      ]],
      password: ['user123', Validators.required]
    })
  }

  protected onSubmit() {
    if (!this.form.valid) {
      this.utils.showAlert('Proverite unete podatke.')
      return
    }

    if (!UserService.login(
      this.form.value.email,
      this.form.value.password
    )) {
      this.utils.showAlert('Email ili lozinka nisu ispravni.')
      return
    }

    let destination = '/'

    if (localStorage.getItem(UserService.TO_KEY)) {
      destination = localStorage.getItem(UserService.TO_KEY)!
      localStorage.removeItem(UserService.TO_KEY)
    }

    this.router.navigateByUrl(destination)
  }
}