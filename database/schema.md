# MongoDB Schema

The project uses MongoDB with Mongoose models.

## User
- `name`, `email`, `password`
- `role`: `admin` or `student`
- `phone`
- `student`: linked student profile

## Student
- `studentId`, `name`, `email`, `phone`
- `course`, `department`, `year`, `guardianName`
- `status`

## FeeStructure
- `course`, `academicYear`
- `tuitionFee`, `examFee`, `libraryFee`, `labFee`, `hostelFee`
- `dueDate`

## Payment
- `student`, `feeStructure`
- `amount`, `method`, `status`
- `transactionId`, `receiptNo`, `paidAt`

## Expense
- `category`, `vendor`, `amount`, `date`
- `department`, `status`, `notes`

## Scholarship
- `student`, `schemeName`
- `requestedAmount`, `verifiedAmount`
- `status`, `verifierNotes`, `documents`

## Reminder
- `student`, `channel`, `message`, `status`, `sentAt`
