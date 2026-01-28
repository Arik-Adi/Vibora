import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

export interface User {
    id: string;
    email: string;
    fullName: string;
    level: number;
    homeClub?: string;
    interests: string[];
    avatarUrl?: string;
}

export interface CreateUserDto {
    email: string;
    full_name: string;
    level: number;
    interests?: string[];
    latitude?: number;
    longitude?: number;
}

@Injectable({
    providedIn: 'root'
})
export class UsersService {
    private http = inject(HttpClient);
    private apiUrl = `${environment.apiUrl}/users`;

    createUser(user: CreateUserDto): Observable<User> {
        return this.http.post<User>(this.apiUrl, user);
    }

    getUser(id: string): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/${id}`);
    }
}
