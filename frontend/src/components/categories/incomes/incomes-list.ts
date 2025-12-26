import {HttpUtils} from "../../../utils/http-utils";
import {DefaultResponseType} from "../../../types/default-response.type";
import {CategoriesResponseType, CategoryType} from "../../../types/categories-response.type";

export class IncomesList {
    readonly openNewRoute: (route: string) => Promise<void>;
    readonly contentContainer: HTMLElement | null;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;
        this.contentContainer = document.getElementById('incomes-list-container');

        this.getIncomes().then();
    }

    private async getIncomes(): Promise<void> {
        const result: DefaultResponseType | CategoriesResponseType = await HttpUtils.request('/categories/income');
        if (result.error) {
            if ('redirect' in result) {
                this.openNewRoute((result as DefaultResponseType).redirect as string).then();
                return;
            }
            return;
        }

        this.showIncomes(result.response as CategoryType[]);
    }

    private showIncomes(incomes: CategoryType[]): void {
        if (!this.contentContainer) return;

        for (let i = 0; i < incomes.length; i++) {
            const colElement: HTMLElement = document.createElement('div');
            colElement.classList.add('col-4');
            colElement.classList.add('categories-col-element');
            const categoryCardElement: HTMLElement = document.createElement('div');
            categoryCardElement.classList.add('category-card');
            const categoryCardHeadingElement: HTMLElement = document.createElement('div');
            categoryCardHeadingElement.classList.add('category-card-heading');
            categoryCardHeadingElement.innerText = incomes[i].title;
            const categoryCardActionsElement: HTMLElement = document.createElement('div');
            categoryCardActionsElement.classList.add('category-card-actions');
            const editButtonElement: HTMLAnchorElement = document.createElement('a');
            editButtonElement.classList.add('btn', 'btn-primary', 'mr-2');
            editButtonElement.href = '/incomes-edit?id=' + incomes[i].id;
            editButtonElement.innerText = 'Редактировать';
            const deleteButtonElement: HTMLAnchorElement = document.createElement('a');
            deleteButtonElement.classList.add('btn', 'btn-danger');
            deleteButtonElement.innerText = 'Удалить';
            deleteButtonElement.setAttribute('data-toggle', 'modal');
            deleteButtonElement.setAttribute('data-target', '#modal-default');
            deleteButtonElement.addEventListener('click', () => {
                const confirmDeleteBtn: HTMLElement | null = document.getElementById('confirm-delete');
                if (confirmDeleteBtn) {
                    (confirmDeleteBtn as HTMLAnchorElement).href = '/incomes-delete?id=' + incomes[i].id;
                }
            });

            categoryCardActionsElement.appendChild(editButtonElement);
            categoryCardActionsElement.appendChild(deleteButtonElement);
            categoryCardElement.appendChild(categoryCardHeadingElement);
            categoryCardElement.appendChild(categoryCardActionsElement);
            colElement.appendChild(categoryCardElement);
            this.contentContainer.prepend(colElement);
        }
    }
}