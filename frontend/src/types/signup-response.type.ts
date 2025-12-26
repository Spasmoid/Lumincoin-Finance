import {UserDataType} from "./user-data.type";

export type SignupResponseType = {
    error: boolean,
    response: {
        user: UserDataType
    }
}