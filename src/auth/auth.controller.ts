
import {
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import { RefreshTokenDto } from './dto/jwtRefresh.dto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiBody,
} from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtRefreshAuthGuard } from './guards/jwt-refreshAuth.guard';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiBearerAuth()
  @Get('/me')
  @UseGuards(JwtAuthGuard)
  getME(@CurrentUser() user: User) {
    return user;
  }

  @ApiOperation({ summary: 'username, email, password' })
  @Post('/signup')
  async SignUp(@Body() signUpDto: SignUpDto) {
    return this.authService.signUp(signUpDto);
  }

  @ApiOperation({ summary: 'username, password' })
  @Post('/signin')
  async SinIn(@Body() signInDto: SignInDto) {
    return this.authService.singIn(signInDto);
  }

  @ApiOperation({ summary: 'Get new access and refresh tokens' })
  @ApiBody({ type: RefreshTokenDto })
  @Post('/refresh')
  @UseGuards(JwtRefreshAuthGuard)
  async refresh(
    @Body() _dto: RefreshTokenDto,
    @CurrentUser() user: User,
  ) {
    return this.authService.refreshTokens(user);
  }

  @ApiOperation({ summary: 'Sign out and revoke refresh token' })
  @ApiBody({ type: RefreshTokenDto })
  @Post('/signout')
  @UseGuards(JwtRefreshAuthGuard)
  async signOut(
    @Body() _dto: RefreshTokenDto,
    @CurrentUser() user: User,
  ) {
    return this.authService.signOut(user.id);
  }
}
