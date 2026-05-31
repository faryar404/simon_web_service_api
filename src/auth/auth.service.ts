import { HttpException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { UserType } from 'generated/prisma';

const saltRound = 10;

interface LoginParams{
    email:string;
    password:string;
}

interface RegisterParams {
    name:string;
    phone:string;
    email:string;
    password:string;
}

@Injectable()
export class AuthService {
    constructor(private readonly prismaService:PrismaService){}

    async login({email,password}:LoginParams){
        const user = await this.prismaService.user.findUnique({
            where:{email}
        })

        if (!user) throw new HttpException('Invalid credential',400);
        
        const isValidPassword = await bcrypt.compare(user.password,password);
        
        if(!isValidPassword) throw new HttpException('Password is not correct',400) ;

        return this.generateJWT(user.id,user.name)
    }

    async register({name,phone,email,password}:RegisterParams,userType:UserType){
        const checkUser = await this.prismaService.user.findUnique({
            where:{email}
        })

        if (checkUser) throw new HttpException('Invalid credential',400);

        const hashedPassword = await bcrypt.hash(password,saltRound)

        const user = await this.prismaService.user.create({
            data:{
                name,
                email,
                phone,
                password:hashedPassword,
                user_type:userType
            }
        })

        return this.generateJWT(user.id,user.name)
    }

    private generateJWT(id:number,name:string){
        return jwt.sign({
            id,
            name
        },'SiMonMembersSecret_ejfndifnbfbdsfv',{
            expiresIn: 60 * 60 * 1000
        })
    }
}
