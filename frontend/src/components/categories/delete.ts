import {HttpUtils} from "../../utils/http-utils";
import {DefaultResponseType} from "../../types/default-response.type";

export class Delete {
    readonly openNewRoute: (route: string) => Promise<void>;
    readonly id: string | null;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        this.id = new URLSearchParams(window.location.search).get('id');
        if (!this.id) {
            this.openNewRoute('/').then();
            return;
        }

        this.deleteOperation().then();
    }

    private async deleteOperation(): Promise<void> {
        const result: DefaultResponseType = await HttpUtils.request('/operations/' + this.id, 'DELETE', true);

        if (result.error) {
            if ('redirect' in result) {
                this.openNewRoute((result as DefaultResponseType).redirect as string).then();
                return;
            }
            return;
        }

        await this.openNewRoute('/list');
        return;
    }
}