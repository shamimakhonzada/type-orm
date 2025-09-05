import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './entities/note.entity';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private readonly noteRepository: Repository<Note>,
  ) {}

  async create(createNoteDto: CreateNoteDto) {
    try {
      const note = this.noteRepository.create(createNoteDto);
      return await this.noteRepository.save(note);
    } catch (error) {
      throw new BadRequestException(`Failed to create note: ${error.message}`);
    }
  }

  async findAll() {
    try {
      const notes = await this.noteRepository.find();
      if (notes.length === 0) {
        throw new NotFoundException('No notes found');
      }
      return notes;
    } catch (error) {
      throw new BadRequestException(`Failed to fetch notes: ${error.message}`);
    }
  }

  async findOne(id: number) {
    try {
      const note = await this.noteRepository.findOneBy({ id });
      if (!note) {
        throw new NotFoundException(`No note found with ID ${id}`);
      }
      return note;
    } catch (error) {
      throw new BadRequestException(
        `Failed to find note with ID ${id}: ${error.message}`,
      );
    }
  }

  async update(id: number, updateNoteDto: UpdateNoteDto) {
    try {
      const note = await this.noteRepository.preload({
        id,
        ...updateNoteDto,
      });

      if (!note) {
        throw new NotFoundException(`No note found with ID ${id}`);
      }

      return await this.noteRepository.save(note);
    } catch (error) {
      throw new BadRequestException(
        `Failed to update note with ID ${id}: ${error.message}`,
      );
    }
  }

  async remove(id: number) {
    try {
      const note = await this.noteRepository.findOneBy({ id });

      if (!note) {
        throw new NotFoundException(`No note found with ID ${id}`);
      }

      return await this.noteRepository.remove(note);
    } catch (error) {
      throw new BadRequestException(
        `Failed to delete note with ID ${id}: ${error.message}`,
      );
    }
  }
}
