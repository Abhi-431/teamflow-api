import axios from 'axios';
import type { ApiErrorBody } from '../types/api.types'; 

export function getErrorMessage(error:unknown):string {
    if(axios.isAxiosError<ApiErrorBody>(error)){
        const message=error.response?.data?.message;
        if(message)return message;
        if(!error.response)return "Cannot reach the server.Please try again."
    }
    if(error instanceof Error)return error.message;
    return "Something went wrong. Please try again."
}