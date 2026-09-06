import { ChangeDetectorRef, Component } from '@angular/core'
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router'
import { FormsModule } from '@angular/forms'
import { UserService } from '../services/user.service'
import { RasaService } from '../services/rasa.service'
import { MessageModel } from '../models/message.model'
import { ToyModel } from '../models/toy.model'
import { Utils } from './utils'

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected year = new Date().getFullYear()
  protected waitingForResponse: boolean = false
  protected botThinkingPlaceholder: string = 'Razmišljam...'
  protected isChatVisible: boolean = false
  protected userMessage: string = ''
  protected messages: MessageModel[] = []

  constructor(
    private router: Router,
    private utils: Utils,
    private cdr: ChangeDetectorRef
  ) {
    this.messages.push({
      type: 'bot',
      text: 'Zdravo! Kako mogu da ti pomognem pri izboru igračke?'
    })
  }

  toggleChat() {
    this.isChatVisible = !this.isChatVisible
  }

  sendUserMessage() {
    if (this.waitingForResponse) {
      return
    }

    const trimmedMessage = this.userMessage.trim()

    if (trimmedMessage === '') {
      return
    }

    this.userMessage = ''
    this.waitingForResponse = true

    this.messages.push({
      type: 'user',
      text: trimmedMessage
    })

    this.messages.push({
      type: 'bot',
      text: this.botThinkingPlaceholder
    })

    RasaService.sendMessage(trimmedMessage)
      .then(rsp => {
        if (rsp.data.length === 0) {
          this.messages.push({
            type: 'bot',
            text: 'Nisam razumeo pitanje. Pokušaj ponovo.'
          })
          return
        }

        for (const message of rsp.data) {
          if (message.attachment) {
            if (
              message.attachment.type === 'toy_list' &&
              Array.isArray(message.attachment.data)
            ) {
              let html = ''

              for (const toy of message.attachment.data as ToyModel[]) {
                html += `<ul class="list-unstyled">`
                html += `<li><strong>${toy.name}</strong></li>`
                html += `<li>Tip: ${toy.type.name}</li>`
                html += `<li>Uzrast: ${toy.ageGroup.name}</li>`
                html += `<li>Cena: ${toy.price} RSD</li>`
                html += `<li><a href="/toy/${toy.permalink}">Detalji</a></li>`
                html += `</ul>`
              }

              this.messages.push({
                type: 'bot',
                text: html
              })
            }

            if (
              message.attachment.type === 'type_list' ||
              message.attachment.type === 'age_group_list' ||
              message.attachment.type === 'target_group_list'
            ) {
              let html = `<ul class="list-unstyled">`

              for (const object of message.attachment.data) {
                html += `<li>${object.name}</li>`
              }

              html += `</ul>`

              this.messages.push({
                type: 'bot',
                text: html
              })
            }

            if (
              message.attachment.type === 'simple_list' &&
              Array.isArray(message.attachment.data)
            ) {
              let html = `<ul class="list-unstyled">`

              for (const object of message.attachment.data) {
                html += `<li>${object}</li>`
              }

              html += `</ul>`

              this.messages.push({
                type: 'bot',
                text: html
              })
            }

            if (message.attachment.type === 'create_reservation') {
              const reservation = message.attachment.data

              if (reservation.permalink) {
                this.router.navigateByUrl(
                  `/toy/${reservation.permalink}/reservation`
                )
              }
            }
          }

          if (message.text) {
            this.messages.push({
              type: 'bot',
              text: message.text
            })
          }
        }
      })
      .catch(() => {
        this.messages.push({
          type: 'error',
          text: 'Došlo je do greške. Pokušaj ponovo kasnije.'
        })
      })
      .finally(() => {
        this.removeBotPlaceholder()
        this.waitingForResponse = false
        this.cdr.detectChanges()
      })
  }

  removeBotPlaceholder() {
    this.messages = this.messages.filter(message => {
      if (message.type === 'bot') {
        return message.text !== this.botThinkingPlaceholder
      }

      return true
    })
  }

  getUserName() {
    const user = UserService.getActiveUser()
    return `${user.firstName} ${user.lastName}`
  }

  hasAuth() {
    return UserService.hasAuth()
  }

  doLogout() {
    this.utils.showDialog(
      'Da li želiš da se odjaviš?',
      () => {
        UserService.logout()
        this.router.navigateByUrl('/login')
      },
      'Odjavi se',
      'Odustani'
    )
  }
}