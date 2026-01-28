import { Component, OnInit, inject, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MapComponent } from '../../shared/components/map/map.component';
import { ViboraButtonComponent } from '../../shared/components/vibora-button/vibora-button.component';
import { MatchesService, Match } from '../../core/services/matches.service';
import { CourtsService, Court } from '../../core/services/courts.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MapComponent, ViboraButtonComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  private matchesService = inject(MatchesService);
  private courtsService = inject(CourtsService);

  matches: WritableSignal<Match[]> = signal([]);
  courts: WritableSignal<Court[]> = signal([]);

  get mapMarkers() {
    const matchMarkers: any[] = [];
    /* 
    // Temporarily hidden as per user request
    const matchMarkers = this.matches().map(m => ({
      lat: m.latitude || 0,
      lng: m.longitude || 0,
      title: 'Match: ' + (m.title || 'Match'),
      type: 'match' as const
    }));
    */

    const courtMarkers = this.courts().map(c => ({
      lat: c.location.coordinates[1], // GeoJSON [lng, lat]
      lng: c.location.coordinates[0],
      title: 'Court: ' + c.name,
      type: 'court' as const,
      address: c.address,
      hebrewName: c.name // The name in the JSON is already in Hebrew
    }));

    return [...matchMarkers, ...courtMarkers];
  }

  ngOnInit() {
    this.matchesService.getMatches().subscribe(data => {
      this.matches.set(data);
    });

    this.courtsService.getCourts().subscribe(data => {
      this.courts.set(data);
    });
  }
}
