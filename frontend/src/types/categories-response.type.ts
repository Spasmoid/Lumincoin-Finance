export type CategoriesResponseType = {
    error: boolean,
    response: Array<CategoryType>;
}

export type CategoryResponseType = {
    error: boolean,
    response: CategoryType;
}

export type CategoryType = {
    id: number,
    title: string,
}