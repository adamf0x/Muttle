import { Alert, Autocomplete, Box, Button, Container, Input, Pagination, Snackbar, TextField, Typography } from "@mui/material";
import admin from "./admin.module.scss";
import api from "../../api";
import type { Breed, Day } from "../../utils/types";
import { Form, useRouteLoaderData } from "react-router";
import { keepPreviousData, useMutation, useQueries } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import Loading from "../../components/Loading";
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

export default function Admin() {

    const [breedInputs, setBreedInputs] = useState([
        {breedName: ""}
    ]);
    const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
    const [snackbarMessage, setSnackbarMessage] = useState<string>("");
    const [daysPage, setDaysPage] = useState<number>(1);
    const [preview, setPreview] = useState<string | null>(null);

    const { token } = useRouteLoaderData("root");

    const getAllBreeds = async (): Promise<Breed[]> => {
        const result = await api.get(`/breeds/all-breeds`);
        return result.data;
    }

    const getAllDays = async () => {
        const result = await api.get('/days/all-days', { params: { page: daysPage },  headers: { Authorization: `Bearer ${token}` } });
        return result.data;
    }

    const results = useQueries({queries: [
        { queryKey: ['allBreeds'], queryFn: getAllBreeds },
        { queryKey: ['allDays', daysPage], queryFn: getAllDays, placeholderData: keepPreviousData }
    ]});
    
    const breeds = results[0].data;
    const days = results[1].data;

    const mutation = useMutation({
        mutationFn: ({ image, breedNames }: {image: File | null, breedNames: string[]}) => api.post("/days/create", { image, breedNames}, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } }),
        onSuccess: () => {
            setSnackbarMessage("New day created");
            setSnackbarOpen(true);
        },
        onError: () => {
            setSnackbarMessage("Error creating new day");
            setSnackbarOpen(true);
        }
    })

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setPreview((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return URL.createObjectURL(file);
        });
    };

    const submitNewBreed = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const imageFile = formData.get("image") as File | null;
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
        if (!imageFile) {
            setSnackbarMessage("No image file selected");
            setSnackbarOpen(true);
            throw Error("Error creating new day. No image file selected");
        }
        await mutation.mutateAsync({ image: imageFile, breedNames: breedNames });  
    };

    const handleSnackbarClose = () => setSnackbarOpen(false);

    const handleChange = (index: number, newValue: string | null) => {
        const newInputs = [...breedInputs];
        newInputs[index].breedName = newValue ?? "";
        setBreedInputs(newInputs);
    }

    const handlePaginationChange = (_: any, value: number) => {
        setDaysPage(value);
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

    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);
    
    return (
        <Container className={admin.adminContainer}>
            <Container className={admin.adminColumn}>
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
                    <Button
                    component="label"
                    role={undefined}
                    variant="contained"
                    tabIndex={-1}
                    startIcon={<CloudUploadIcon />}>
                        Upload Image
                        <Input type="file" sx={{display: "none"}} name="image" onChange={handleFileChange}/>
                    </Button>
                    {preview &&
                        <>
                            <Typography variant="body2" sx={{ mt: 1, mb: 1 }}>
                                Preview:
                            </Typography>
                            <Box
                                component="img"
                                src={preview}
                                alt="Preview"
                                sx={{
                                    maxWidth: 300,
                                    maxHeight: 300,
                                    borderRadius: 2,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    objectFit: 'cover',
                            }}/>
                        </>
                    }
                    { 
                        breedInputs.map((_, idx) => 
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
                            <Button key={idx} onClick={() => handleRemoveInput(idx)}>Remove</Button>
                        </Box>)
                    }
                    <Button onClick={addBreed} sx={{"width": "50%"}}>Add Breed</Button>
                    <Button
                        type="submit">
                        Submit New Day
                    </Button>
                </Form>
            </Container>
            <Container className={admin.adminColumn}>
                <Typography>All days:</Typography>
                { results[1].isLoading ? <Loading/> : 
                    <Container className={admin.allDaysContainer}>
                        {
                            days.data.map((day: Day) => {
                                return (
                                    <>
                                        <Typography style={{"fontWeight": "bold"}}>{day.date.toString()}:</Typography>
                                        <Typography>{day.breeds.map(breed => breed.breedName).toString()}</Typography>
                                    </>
                                )
                            })
                        }
                        <Pagination count={results[1].data.meta.totalPages} variant="outlined" shape="rounded" onChange={handlePaginationChange}></Pagination>
                    </Container>
                }
            </Container>
        </Container>
    )
}