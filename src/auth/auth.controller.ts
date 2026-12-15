
import {Body, Controller, Get, Post, UseGuards,} from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import {ApiBearerAuth, ApiOperation} from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../user/entities/user.entity';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtRefreshAuthGuard } from './guards/jwt-refreshAuth.guard';
import type { Response } from 'express';
import { Res } from '@nestjs/common';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiBearerAuth()
  @Get('/me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser() user: User) {
    return this.authService.getProfile(user);
  }

  @ApiOperation({ summary: 'username, email, password' })
  @Post('/signup')
  async signUp(@Body() signUpDto: SignUpDto,@Res({ passthrough: true }) response: Response) {
    const result = await this.authService.signUp(signUpDto);
    return this.sendAuthResponse(response, result);}


  @ApiOperation({ summary: 'username, password' })
  @Post('/signin')
  async signIn(@Body() signInDto: SignInDto,@Res({ passthrough: true }) response: Response) {
    const result = await this.authService.singIn(signInDto);
    return this.sendAuthResponse(response, result);}


  @ApiOperation({ summary: 'Get new access and refresh tokens' })
  @Post('/refresh') 
  @UseGuards(JwtRefreshAuthGuard)
  async refresh(@CurrentUser() user: User, @Res({ passthrough: true }) response: Response,){
    const result = await this.authService.refreshTokens(user);
    return this.sendAuthResponse(response, result);}


  @ApiOperation({ summary: 'Sign out and revoke refresh token' })
  @Post('/signout')
  @UseGuards(JwtRefreshAuthGuard)
  async signOut(@CurrentUser() user: User,@Res({ passthrough: true }) response: Response) {
    const result = await this.authService.signOut(user.id);
    response.clearCookie('refreshToken', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/auth',});
      return result;
    }

  private setRefreshTokenCookie(response: Response, refreshToken: string) {
    response.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

private sendAuthResponse(
  response: Response,
  result: {
    access_token: string;
    refresh_token: string;
    user: any;
  },
) {
  this.setRefreshTokenCookie(response, result.refresh_token);

  const { refresh_token, ...publicResponse } = result;

  return publicResponse;
}
}
