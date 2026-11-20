import { Alert, Autocomplete, Box, Button, Container, Input, Snackbar, TextField, Typography } from "@mui/material";
import admin from "./admin.module.scss";
import api from "../../api";
import type { Breed } from "../../utils/types";
import { Form, useRouteLoaderData } from "react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";

export default function Admin() {

    const [breedInputs, setBreedInputs] = useState([
        {breedName: ""}
    ]);
    const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
    const [snackbarMessage, setSnackbarMessage] = useState<string>("");

    const getAllBreeds = async (): Promise<Breed[]> => {
        const result = await api.get(`/breeds/all-breeds`);
        return result.data;
    }
    const results = useQuery({ queryKey: ['allBreeds'], queryFn: getAllBreeds });
    
    const breeds = results.data;

    const { user, token } = useRouteLoaderData("root");

    const mutation = useMutation({
        mutationFn: ({ imageUrl, breedNames }: {imageUrl: string, breedNames: string[]}) => api.post("/days/create", { imageUrl, breedNames}, { headers: { Authorization: `Bearer ${token}` }}),
    })

    const submitNewBreed = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        const imageUrl = event.currentTarget.imageURL.value;
        const breedNames = breedInputs.map((breedInput, idx) => {
            const breedName = breedInput.breedName;
            if (!breedName.trim()) {
                setSnackbarMessage(`Empty breed name at at input ${idx + 1}`);
                setSnackbarOpen(true);
                throw Error(`Error creating new day. Missing breed name at input ${idx + 1}`);
            } else {
                return breedName;
            }
        })
        try {
            await mutation.mutateAsync({ imageUrl: imageUrl, breedNames: breedNames });
            setSnackbarMessage("New day created");
            setSnackbarOpen(true);
            event.currentTarget.reset();
        } catch {
            setSnackbarMessage("Error creating new day");
            setSnackbarOpen(true);
        }
    };

    const handleSnackbarClose = () => setSnackbarOpen(false);

    const handleChange = (index: number, newValue: string | null) => {
        const newInputs = [...breedInputs];
        newInputs[index].breedName = newValue ?? "";
        setBreedInputs(newInputs);
    }

    const addBreed = () => {
       setBreedInputs([
        ...breedInputs, 
        {breedName: ""}
       ]);
    };

    const handleRemoveInput = (index: number) => {
        const newInputs = [...breedInputs];
        newInputs.splice(index, 1);
        setBreedInputs(newInputs);
    };
    
    return (
        <Container className={admin.adminContainer}>
            <Typography sx={{"paddingBlockEnd": "50px"}}>Remember to use the reddit preview image url and not the regular image url.</Typography>
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={3000} // 3 seconds
                onClose={handleSnackbarClose}
                anchorOrigin={{ vertical: "top", horizontal: "center" }}
            >
                <Alert onClose={handleSnackbarClose} severity={snackbarMessage === "New day created" ? "success" : "error"} sx={{ width: "100%" }}>
                {snackbarMessage}
                </Alert>
            </Snackbar>
            <Form className={admin.adminForm} onSubmit={submitNewBreed}>
                <Input type="text" placeholder="image url" name="imageURL"/>
                { 
                    breedInputs.map((breedName, idx) => 
                    <Box key={idx} className={admin.breedInput}>
                        <Autocomplete
                            value={breedInputs[idx].breedName}
                            groupBy={(option) => option.charAt(0)}
                            options={breeds ? breeds.map((breed) => breed.breedName).sort() : []}
                            renderInput={(params) => (
                                <TextField
                                {...params}
                                label="Enter Breed"
                                />
                            )}
                            getOptionDisabled={(option) => breedInputs.map(breedInput => breedInput.breedName).includes(option)}
                            onChange = {(_, value) => handleChange(idx, value)}
                            className={admin.autocomplete}
                        />
                        <Button key={idx} onClick={handleRemoveInput}>Remove</Button>
                    </Box>)
                }
                <Button onClick={addBreed} sx={{"width": "50%"}}>Add Breed</Button>
                <Button
                    type="submit">
                    Submit New Day
                </Button>
            </Form>
        </Container>
    )
}