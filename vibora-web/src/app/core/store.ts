import { signalStore, withState } from '@ngrx/signals';

export interface User {
    id: string;
    email: string;
    fullName: string;
    level: number;
}

interface AppState {
    user: User | null;
    isLoading: boolean;
}

const initialState: AppState = {
    user: null,
    isLoading: false,
};

export const AppStore = signalStore(
    { providedIn: 'root' },
    withState(initialState)
);
