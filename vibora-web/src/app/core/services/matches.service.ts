import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable, of } from 'rxjs'; // Import 'of' for mock data

export interface Match {
    id: string;
    organizerId: string;
    start_time: string;
    end_time: string;
    level_min: number;
    level_max: number;
    status: 'OPEN' | 'FULL' | 'SOS' | 'COMPLETED';
    slots_needed: number;
    description?: string;
    latitude?: number;
    longitude?: number;
    location?: any; // PostGIS Point
    title?: string; // Frontend helper
}

@Injectable({
    providedIn: 'root'
})
export class MatchesService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/matches`;

    getMatches(): Observable<Match[]> {
        // return this.http.get<Match[]>(this.apiUrl);

        // Mock Data for Demo
        return of([
            {
                id: '1',
                organizerId: 'u1',
                start_time: new Date().toISOString(),
                end_time: new Date().toISOString(),
                level_min: 3.5,
                level_max: 5.0,
                status: 'OPEN',
                slots_needed: 1,
                latitude: 32.0853,
                longitude: 34.7818,
                title: 'Morning Match @ Tel Aviv',
                description: 'Looking for a solid 4th player.'
            },
            {
                id: '2',
                organizerId: 'u2',
                start_time: new Date().toISOString(),
                end_time: new Date().toISOString(),
                level_min: 5.0,
                level_max: 7.0,
                status: 'SOS',
                slots_needed: 1,
                latitude: 32.0900,
                longitude: 34.7700,
                title: 'Pro Level - SOS!',
                description: 'Need a sub ASAP!'
            },
            {
                id: '3',
                organizerId: 'u3',
                start_time: new Date().toISOString(),
                end_time: new Date().toISOString(),
                level_min: 2.0,
                level_max: 3.0,
                status: 'OPEN',
                slots_needed: 2,
                latitude: 32.0800,
                longitude: 34.7900,
                title: 'Beginner Friendly Game',
                description: 'Just for fun.'
            }
        ] as Match[]);
    }

    createMatch(match: any): Observable<Match> {
        return this.http.post<Match>(this.apiUrl, match);
    }
}
