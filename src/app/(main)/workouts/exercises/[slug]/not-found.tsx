import Link from 'next/link';
import { Alert, Button, Container } from '@mui/material';

export default function ExerciseNotFound() {
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Alert
        severity="error"
        action={
          <Button component={Link} href="/workouts/exercises" color="inherit" size="small">
            All exercises
          </Button>
        }
      >
        Exercise not found
      </Alert>
    </Container>
  );
}
