// src/types/express.d.ts

import { IUser } from '../models/User'; 


declare global {
  namespace Express {
    export interface Request {
      user?: IUser; 
    }
  }
}