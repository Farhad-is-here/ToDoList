import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from '../user/entities/user.entity';
import { UserService } from '../user/user.service';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly usersService: UserService,
  ) {}

  private getPublicUser(user: User) {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    };
  }
  getProfile(user: User) {
  return this.getPublicUser(user);
}

  private async generateTokens(user: User) {
    const accessPayload = {
      sub: user.id,
      username: user.username,
      type: 'access'
    };
    const refreshPayload = {
      sub: user.id,
      username: user.username,
      type: 'refresh'
    }

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.configService.getOrThrow<string>(
          'JWT_REFRESH_SECRET',
        ),
        expiresIn: '7d',
      }),
    ]);

    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

    await this.userRepo.update(user.id, {
      hashedRefreshToken,
    });

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      user: this.getPublicUser(user),
    };
  }

  async signUp(signUpDto: SignUpDto) {
    const { email, username, password } = signUpDto;

    const existingUser = await this.usersService.findOneByEmail(email);

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const existingUsername =
      await this.usersService.findOneByUsername(username);

    if (existingUsername) {
      throw new ConflictException('Username already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.usersService.create(username, email, hashedPassword);

    return this.generateTokens(user);
  }

  async singIn(signInDto: SignInDto) {
    const { username, password } = signInDto;

    const user = await this.usersService.findOneByUsername( username );

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPassValid = await bcrypt.compare(
      password,
      user.hashedPassword,
    );

    if (!isPassValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateTokens(user);
  }

  async refreshTokens(user: User) {
    return this.generateTokens(user);
  }

  async signOut(userId: string) {
    await this.userRepo.update(userId, {
      hashedRefreshToken: null,
    });

    return {
      message: 'Signed out successfully',
    };
  }
}