export class Logout {
    readonly openNewRoute: (route: string) => Promise<void>;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        if (!localStorage.getItem('accessToken') || !localStorage.getItem('refreshToken')) {
            this.openNewRoute('/login').then();
        }

        this.logout().then();
    }

    private async logout(): Promise<void> {
        await fetch('http://localhost:3000/api/logout',{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                refreshToken: localStorage.getItem('refreshToken')
            })
        });

        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userData');

        location.reload();

        await this.openNewRoute('/login');
    }
}