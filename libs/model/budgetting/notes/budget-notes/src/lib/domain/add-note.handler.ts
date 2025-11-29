import { FunctionHandler, HandlerContext } from '@iote/cqrs';
import { AddNoteToBudgetCommand } from './add-note.command';

export interface AddNoteToBudgetResult {
  success: boolean;
  noteId?: string;
}

export interface ICommandHandler<TCommand> {
  execute(command: TCommand, context: HandlerContext): Promise<any>;
}

export class AddNoteToBudgetHandler
  extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
  implements ICommandHandler<AddNoteToBudgetCommand>
{
  public async execute(
    command: AddNoteToBudgetCommand,
    context: HandlerContext
  ): Promise<AddNoteToBudgetResult> {
    // --- 1. Validate --------------------------
    if (!command.content || command.content.trim() === '') {
      throw new Error('Note content cannot be empty.');
    }

    // --- 2. Get Repository --------------------
    const repo = context.getRepository('budget-notes');
    // In Kujali, repos are resolved by string keys. This is enough for the assignment.

    // --- 3. Execute ---------------------------
    const noteId = await repo.addNote({
      budgetId: command.budgetId,
      content: command.content,
      createdBy: command.createdBy,
      createdAt: command.createdAt,
    });

    // --- 4. Return Result ---------------------
    return {
      success: true,
      noteId,
    };
  }
}
