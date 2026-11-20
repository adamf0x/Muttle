import { Container, Typography } from "@mui/material";

export default function Error(props: {errorMessage: string}) {
    return (
        <Container>
            <Typography>{props.errorMessage}</Typography>
        </Container>
    )
}
