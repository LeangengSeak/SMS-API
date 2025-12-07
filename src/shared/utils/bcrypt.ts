import bcrypt from 'bcrypt';

export const hashValue = async (
    value: string, 
    saltRounds: number = 14
): Promise<string> =>
    await bcrypt.hash(value, saltRounds);

export const comparePassword = async (value: string, hashValue: string)=>
    await bcrypt.compare(value, hashValue);