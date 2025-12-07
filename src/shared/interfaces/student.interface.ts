export interface updateDataDTO {
    firstName?: string | undefined;
    lastName?: string | undefined;
    gender?: "Male" | "Female" | undefined;
}

export interface GetAllStudentsDTO {
    page: number;
    per_page: number;
    sort_dir: 'asc' | 'desc';
    search: string;
    student_code: string;
}