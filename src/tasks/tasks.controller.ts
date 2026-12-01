import {Controller,Get,Post,Body,Patch,Param,Delete,ParseUUIDPipe,UseGuards} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { User } from '../user/entities/user.entity';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ApiOperation } from '@nestjs/swagger';


@Controller('tasks')
@UseGuards(JwtAuthGuard) // every route needs login
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @ApiOperation({summary: 'message, priority [LOW, MEDIUM, HIGH], status[TODO, IN_PROGRESS, DONE]'})
  @Post()
  create(@Body() createTaskDto: CreateTaskDto, @CurrentUser() user: User,) {
    return this.tasksService.create(createTaskDto, user);
  }

  // Normal users → only their tasks
  @Get()
  findAll(@CurrentUser() user: User) {
    return this.tasksService.findAll(user);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    return this.tasksService.findOne(id, user);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUser() user: User,
  ) {
    return this.tasksService.update(id, updateTaskDto, user);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    return this.tasksService.remove(id, user);
  }
}