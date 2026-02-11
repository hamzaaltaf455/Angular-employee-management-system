import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MockDataService } from './core/services/mock-data.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  constructor(private mockDataService: MockDataService) {}

  ngOnInit(): void {
    // Initialize mock data on app startup
    this.mockDataService.initializeMockData();
  }
}
