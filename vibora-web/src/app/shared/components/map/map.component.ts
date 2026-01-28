import { Component, ElementRef, Input, OnDestroy, OnInit, ViewChild, inject, PlatformRef, PLATFORM_ID, ViewEncapsulation } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import * as L from 'leaflet';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './map.component.html',
  styleUrl: './map.component.css',
  encapsulation: ViewEncapsulation.None
})
export class MapComponent implements OnInit, OnDestroy {
  @ViewChild('mapContainer') mapContainer!: ElementRef;
  @Input() markers: {
    lat: number;
    lng: number;
    title?: string;
    type: 'court' | 'match';
    address?: string;
    hebrewName?: string;
  }[] = [];

  private map: L.Map | undefined;
  private platformId = inject(PLATFORM_ID);

  private icons = {
    waze: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 text-blue-400"><path d="M18.846 12.016c.365-.219.646-.531.813-.922.188-.422.25-.891.172-1.375-.203-1.297-1.078-2.313-2.281-2.656-.609-.172-1.25-.156-1.844.047-.578.188-1.078.531-1.453.984l-.656.813-.656-.813c-.375-.453-.875-.797-1.453-.984-.594-.203-1.234-.219-1.844-.047-1.188.328-2.078 1.359-2.281 2.656-.078.484-.016.953.172 1.375.167.391.448.703.813.922l5.25 3.094 5.25-3.094zM12 21c-4.969 0-9-4.031-9-9 0-4.969 4.031-9 9-9s9 4.031 9 9c0 4.969-4.031 9-9 9z"/></svg>',
    googleMaps: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" class="w-6 h-6 text-green-500"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>'
  };

  ngOnInit(): void {
    // Leaflet requires window object, ensure we are in browser
    if (isPlatformBrowser(this.platformId)) {
      // Fix for default marker icon issues in webpack/angular
      this.fixMarkerIcons();
    }
  }

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.initMap();
    }
  }

  private initMap(): void {
    if (!this.mapContainer) return;

    // Wait for layout to stabilize
    setTimeout(() => {
      // Default to Tel Aviv
      this.map = L.map(this.mapContainer.nativeElement).setView([32.0853, 34.7818], 12);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(this.map);

      // Add Markers
      this.markers.forEach(marker => {
        if (marker.type === 'court') {
          // Render Courts as Dots (CircleMarkers)
          const popupContent = this.createCourtPopupHtml(marker);

          L.circleMarker([marker.lat, marker.lng], {
            radius: 8,
            fillColor: '#00D1B2', // Teal/Cyan color for courts
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
          })
            .bindPopup(popupContent, {
              className: 'court-custom-popup',
              minWidth: 300,
              maxWidth: 300
            })
            .addTo(this.map!);
        } else {
          // Render Matches as Standard Icons
          L.marker([marker.lat, marker.lng])
            .bindPopup(marker.title || '')
            .addTo(this.map!);
        }
      });
      // ... rest of user location logic ...

      // Get User Location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            this.map?.setView([latitude, longitude], 14);
            L.circle([latitude, longitude], {
              color: '#FF6B00',
              fillColor: '#FF6B00',
              fillOpacity: 0.5,
              radius: 500
            }).addTo(this.map!)
              .bindPopup('You are here');
          },
          (error) => {
            console.warn('Geolocation access denied', error);
          }
        );
      }

      // Force a resize calculation
      this.map.invalidateSize();
    }, 100);
  }

  private fixMarkerIcons() {
    const DefaultIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });

    L.Marker.prototype.options.icon = DefaultIcon;
  }

  private createCourtPopupHtml(marker: any): string {
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${marker.lat},${marker.lng}`;
    const wazeUrl = `https://waze.com/ul?ll=${marker.lat},${marker.lng}&navigate=yes`;

    // Extract Hebrew name if it's mixed in title or use provided hebrewName
    // Assuming title is "Court: Hebrew Name" based on previous logic
    const displayName = marker.hebrewName || marker.title?.replace('Court: ', '') || 'Padle Court';

    return `
      <div class="flex flex-col font-sans text-center">
        <!-- Header -->
        <div class="p-4 border-b border-neutral-700 bg-neutral-800/50">
          <h3 class="text-sm font-medium text-gray-400 uppercase tracking-wider mb-1">Court Name</h3>
          <h2 class="text-lg font-bold text-white leading-tight">${displayName}</h2>
        </div>

        <!-- Body -->
        <div class="p-4 space-y-4">
          <!-- Address & Navigation -->
          <div class="flex flex-col items-center">
            <p class="text-sm text-gray-300 mb-2 min-h-[40px]">${marker.address || 'Address not available'}</p>
            <div class="flex gap-3 justify-center">
              <a href="${wazeUrl}" target="_blank" class="flex items-center justify-center p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors border border-neutral-700 group" title="Navigate with Waze">
                <img src="/icons/waze.svg" class="w-6 h-6" alt="Waze"/>
              </a>
              <a href="${googleMapsUrl}" target="_blank" class="flex items-center justify-center p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors border border-neutral-700 group" title="Navigate with Google Maps">
                <img src="https://upload.wikimedia.org/wikipedia/commons/a/aa/Google_Maps_icon_%282020%29.svg" class="w-6 h-6" alt="Google Maps"/>
              </a>
            </div>
          </div>

          <!-- Separator -->
          <div class="border-t border-neutral-700 my-4"></div>

          <!-- Opening Hours (Mock) -->
          <div class="space-y-1 flex flex-col items-center">
            <div class="flex items-center gap-2 text-sm text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <p class="text-white font-medium">Opening Hours</p>
            </div>
            <div class="text-sm text-gray-400">
              <p>Sun-Thu: 08:00 - 23:00</p>
              <p>Fri-Sat: 08:00 - 18:00</p>
            </div>
          </div>
        </div>

        <!-- Footer / Action -->
        <div class="p-3 border-t border-neutral-700 bg-neutral-800/30">
          <a href="https://lazuz.co.il" target="_blank" class="flex items-center justify-center w-full py-2.5 px-4 bg-primary hover:bg-primary-dark !text-neutral-900 font-bold rounded-lg transition-all shadow-lg hover:shadow-primary/20 text-sm">
            Book on Lazuz app
            <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 ml-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
          </a>
        </div>
      </div>
    `;
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }
}
