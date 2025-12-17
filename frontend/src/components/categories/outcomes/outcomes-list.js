import {HttpUtils} from "../../../utils/http-utils.js";

export class OutcomesList {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;
        this.contentContainer = document.getElementById('outcomes-list-container');

        this.getOutcomes().then();
    }

    async getOutcomes() {
        const result = await HttpUtils.request('/categories/expense');
        if (result.error || result.response.length < 1) {
            return result.redirect ? this.openNewRoute(result.redirect) : null;
        }

        this.showOutcomes(result.response);
    }

    showOutcomes(outcomes) {
        for (let i = 0; i < outcomes.length; i++) {
            const colElement = document.createElement('div');
            colElement.classList.add('col-4');
            colElement.classList.add('categories-col-element');
            const categoryCardElement = document.createElement('div');
            categoryCardElement.classList.add('category-card');
            const categoryCardHeadingElement = document.createElement('div');
            categoryCardHeadingElement.classList.add('category-card-heading');
            categoryCardHeadingElement.innerText = outcomes[i].title;
            const categoryCardActionsElement = document.createElement('div');
            categoryCardActionsElement.classList.add('category-card-actions');
            const editButtonElement = document.createElement('a');
            editButtonElement.classList.add('btn', 'btn-primary', 'mr-2');
            editButtonElement.href = '/outcomes-edit?id=' + outcomes[i].id;
            editButtonElement.innerText = 'Редактировать';
            const deleteButtonElement = document.createElement('a');
            deleteButtonElement.classList.add('btn', 'btn-danger');
            deleteButtonElement.innerText = 'Удалить';
            deleteButtonElement.setAttribute('data-toggle', 'modal');
            deleteButtonElement.setAttribute('data-target', '#modal-default');
            deleteButtonElement.addEventListener('click', () => {
                document.getElementById('confirm-delete').href = '/outcomes-delete?id=' + outcomes[i].id;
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