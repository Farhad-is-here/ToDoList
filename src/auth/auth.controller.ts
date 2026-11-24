import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService){}

    @ApiBearerAuth()
    @Get('/me')
    @UseGuards(JwtAuthGuard)
    getME (@CurrentUser() user: User){
        return user;
    }

    @ApiOperation({summary: 'username, email, password'})
    @Post('/signup')
    async SignUp(@Body() signUpDto: SignUpDto){
        return this.authService.signUp(signUpDto)

    }

    @ApiBearerAuth()
    @ApiOperation({summary: 'username, password'})
    @Post('/signin')
    async SinIn(@Body() signInDto: SignInDto){
        return this.authService.singIn(signInDto)
    }

    @Post('/signout')
    signOut(){
        return {message: "signed out !"}
    }
    
}
