import { Profile } from './profile/profile'
import { Routes } from '@angular/router'
import { Home } from './home/home'
import { About } from './about/about'
import { Login } from './login/login'
import { Signup } from './signup/signup'
import { Details } from './details/details'
import { Reservation } from './reservation/reservation'
import { Cart } from './cart/cart'

export const routes: Routes = [
  { path: '', title: 'Početna', component: Home },
  { path: 'about', title: 'O nama', component: About },
  { path: 'login', title: 'Prijava', component: Login },
  { path: 'signup', title: 'Registracija', component: Signup },
  {
  path: 'cart',
  title: 'Korpa rezervacija',
  component: Cart
},{
  path: 'profile',
  title: 'Profil',
  component: Profile
},
  {
    path: 'toy/:path/reservation',
    title: 'Rezervacija igračke',
    component: Reservation
  },
  {
    path: 'toy/:path',
    title: 'Detalji igračke',
    component: Details
  },
  { path: '**', redirectTo: '' }
]