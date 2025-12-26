export type OperationsResponseType = {
    error: boolean,
    response: Array<OperationType>
}

export type OperationResponseType = {
    error: boolean,
    response: OperationType
}

export type OperationType = {
    id: number,
    type: 'income' | 'expense',
    amount: number,
    date: string,
    comment: string,
    category?: string
}