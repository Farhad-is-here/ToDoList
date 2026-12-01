import { Injectable, NotFoundException } from '@nestjs/common';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class UserService {
    
    constructor(
        @InjectRepository(User)
        private repo: Repository<User>){}


    create(username: string, email: string, hashedPassword: string){
        const user = this.repo.create({username, email, hashedPassword})
        return this.repo.save(user)
    }

    findOneById(id: string){
        return this.repo.findOneBy({id})
    }

    findOneByUsername(username: string){
        return this.repo.findOneBy({username})
    }

    findAll(){
        return this.repo.find()
    }

    findOneByEmail(email: string){
        return this.repo.findOneBy({email})
    }

    async remove(id: string, attrs: Partial<User>){
        const user = await this.findOneById(id)
        if(!user){
            throw new NotFoundException("user not found")

        }
        Object.assign(user, attrs);
        return this.repo.save(user)

    }

    async update(id: string){
        const user = await this.findOneById(id)
        if(!user){
            throw new NotFoundException("user not found")
        }
        return this.repo.remove(user)
    }

}
