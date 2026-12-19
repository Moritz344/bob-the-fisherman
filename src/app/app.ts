import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { About } from './about/about';
import { AppState } from './app-state';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, About],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  public state = inject(AppState);
  protected readonly title = signal('bob-the-fisherman');
}
