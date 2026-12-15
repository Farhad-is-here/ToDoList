import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Task } from '../../tasks/entities/tasks.entity';
import { Exclude } from 'class-transformer';


export enum UserRole{
  USER = "USER",
  ADMIN = "ADMIN",
}


@Entity('users')                     
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({unique: true})
  email!: string

  @Column({ unique: true })
  username!: string;

  @Column()
  @Exclude()
  hashedPassword!: string;


  @Column({
  type: 'varchar',
  nullable: true,
  select: false,}) // only returned in queries with .addSelect()
  hashedRefreshToken!: string | null;

  // One user has many tasks
  @OneToMany(() => Task, (task) => task.user)
  tasks!: Task[];

  @Column({
    type: "enum",
    enum: UserRole,
    default: UserRole.USER
  })
  role: UserRole;
  

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}