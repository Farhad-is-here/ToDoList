import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Task } from './entities/tasks.entity';
import { User, UserRole } from '../user/entities/user.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { Repository } from 'typeorm';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
    constructor(
        @InjectRepository(Task) private taskRepo: Repository<Task>
){}
    create(createTaskDto: CreateTaskDto, user: User){
        const task = this.taskRepo.create({...createTaskDto, user});
        return this.taskRepo.save(task)}
        
    
    async findAll(user: User): Promise<Task[]> {
  // Admin sees everything
        if (user.role === UserRole.ADMIN) {
            return this.taskRepo.find({
                relations: {user: true} });
        }
        
        return this.taskRepo.find({
            where: { user: { id: user.id } },});
        }


    async findOne(id: string, user: User){
        const task = await this.taskRepo.findOne({
            where: {id},
            relations: {user: true}
        })
        if(!task){
            throw new NotFoundException(`Task with ID ${id} not found`)
        }
        if (user.role !== UserRole.ADMIN && task.user.id !== user.id) {
    throw new ForbiddenException('Not allowed !');
  }
        return task
    }

    async remove(id: string, user: User){
        const task = await this.findOne(id, user)
        await this.taskRepo.remove(task)
        return {
        message: 'Task deleted successfully',
    };

    }
    async update(id: string, updateTask: UpdateTaskDto, user: User){
        const task = await this.findOne(id, user)
        Object.assign(task, updateTask)
        return this.taskRepo.save(task)
    }
}
