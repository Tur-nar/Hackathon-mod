import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../lib/database/prisma.service.js';
import { CreateHackathonDto } from './dto/create-hackathon.dto.js';
import { UpdateHackathonDto } from './dto/update-hackathon.dto.js';

const hackathonSelect = {
  id: true,
  name: true,
  description: true,
  startDate: true,
  endDate: true,
  isActive: true,
  authorId: true,
  createdAt: true,
  updatedAt: true,
  author: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  _count: {
    select: {
      participants: true,
    },
  },
} as const;

const participantSelect = {
  id: true,
  hackathonId: true,
  userId: true,
  joinedAt: true,
} as const;

@Injectable()
export class HackathonService {
  constructor(private readonly prisma: PrismaService) {}

  create(createHackathonDto: CreateHackathonDto, authorId: string) {
    return this.prisma.hackathon.create({
      data: {
        name: createHackathonDto.name,
        description: createHackathonDto.description,
        startDate: createHackathonDto.startsAt,
        endDate: createHackathonDto.endAt,
        isActive: createHackathonDto.isActive,
        authorId,
      },
      select: hackathonSelect,
    });
  }

  findAll() {
    return this.prisma.hackathon.findMany({
      select: hackathonSelect,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const hackathon = await this.prisma.hackathon.findUnique({
      where: { id },
      select: hackathonSelect,
    });

    if (!hackathon) {
      throw new NotFoundException('Hackathon not found');
    }

    return hackathon;
  }

  async join(id: string, userId: string) {
    const hackathon = await this.prisma.hackathon.findUnique({
      where: { id },
      select: {
        id: true,
        isActive: true,
        endDate: true,
      },
    });

    if (!hackathon) {
      throw new NotFoundException('Hackathon not found');
    }

    if (!hackathon.isActive) {
      throw new BadRequestException('Hackathon is not active');
    }

    if (hackathon.endDate <= new Date()) {
      throw new BadRequestException('Hackathon has ended');
    }

    try {
      return await this.prisma.hackathonParticipant.create({
        data: {
          hackathonId: id,
          userId,
        },
        select: participantSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException('User has already joined this hackathon');
      }

      throw error;
    }
  }

  async update(id: string, updateHackathonDto: UpdateHackathonDto) {
    await this.ensureHackathonExists(id);

    return this.prisma.hackathon.update({
      where: { id },
      data: {
        name: updateHackathonDto.name,
        description: updateHackathonDto.description,
        startDate: updateHackathonDto.startsAt,
        endDate: updateHackathonDto.endAt,
        isActive: updateHackathonDto.isActive,
      },
      select: hackathonSelect,
    });
  }

  async remove(id: string) {
    await this.ensureHackathonExists(id);

    return this.prisma.hackathon.delete({
      where: { id },
      select: hackathonSelect,
    });
  }

  private async ensureHackathonExists(id: string) {
    const hackathon = await this.prisma.hackathon.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!hackathon) {
      throw new NotFoundException('Hackathon not found');
    }
  }
}
