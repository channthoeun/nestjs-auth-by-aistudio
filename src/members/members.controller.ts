import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';
import { MembersService } from './members.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { SearchMemberDto } from './dto/search-member.dto';

@UseGuards(FirebaseAuthGuard)
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Get('profile')
  getProfile(@Request() req: any) {
    return this.membersService.getProfile(req.user.uid);
  }

  @Post('profile')
  createProfile(@Request() req: any, @Body() dto: CreateMemberDto) {
    return this.membersService.createProfile(req.user.uid, dto);
  }

  @Put('profile')
  updateProfile(@Request() req: any, @Body() dto: UpdateMemberDto) {
    return this.membersService.updateProfile(req.user.uid, dto);
  }

  @Get('search')
  search(@Request() req: any, @Query() filters: SearchMemberDto) {
    return this.membersService.search(filters, req.user.uid);
  }

  @Get('recommendations')
  getRecommendations(@Request() req: any) {
    return this.membersService.getRecommendations(req.user.uid);
  }

  @Post('connect/:targetUserId')
  connect(@Request() req: any, @Param('targetUserId') targetUserId: string) {
    return this.membersService.sendConnectRequest(req.user.uid, targetUserId);
  }
}
