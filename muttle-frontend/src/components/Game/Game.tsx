import { Autocomplete, Box, Button, TextField, Dialog, Typography, Alert, Snackbar, List, ListItem } from "@mui/material";
import game from "./game.module.scss";
import type { Breed, Day } from "../../utils/types";
import api from "../../api";
import { useMutation, useQueries } from "@tanstack/react-query";
import Loading from "../Loading";
import Error from "../Error";
import { useEffect, useState } from "react";
import { Form, useRouteLoaderData } from "react-router";
import { LocalStorage } from "../../LocalStorageManager";
import Confetti from 'react-confetti-boom';

const GUESS_STATUS = {
    BLANK: 0,
    INCORRECT: 1,
    CORRECT: 2
}

export default function Game( { mode } : { mode: string }) {
    const { user, token } = useRouteLoaderData("root");
    const [breedGuess, setBreedGuess] = useState<string | null>("");
    const [numCorrectGuesses, setNumCorrectGuesses] = useState<number>(0);
    const [gameWon, setGameWon] = useState<boolean>(false);
    const [gameLost, setGameLost] = useState<boolean>(false);
    const [guessedBreeds, setGuessedBreeds] = useState<string[]>([]);
    const [guesses, setGuesses] = useState<Array<number>>(Array(8).fill(0));
    const [open, setOpen] = useState<boolean>(false);
    const [showHints, setShowHints] = useState<boolean>(false);
    const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
    const [snackbarMessage, setSnackbarMessage] = useState<string>("");
    const [unguessedBreeds, setUnguessedBreeds] = useState<string[]>([]);
    const [shownHints, setShownHints] = useState<string[]>([]);
    const [selectedItem, setSelectedItem] = useState<string>();

    const getBreedToGuess = async (): Promise<Day> => {
        const result = mode === "daily" ? await api.get('/days/most-recent') : await api.get('/days/random');
        return result.data;
    }
    const getAllBreeds = async (): Promise<Breed[]> => {
        const result = await api.get(`/breeds/all-breeds`);
        return result.data;
    }

    const results = useQueries({queries: [
        { queryKey: ["breedToGuess"], queryFn: getBreedToGuess, refetchOnWindowFocus: false},
        { queryKey: ['allBreeds'], queryFn: getAllBreeds },  
    ]})

    const guessMutation = useMutation({
        mutationFn: ({dayId, guesses, hintsShown}: { dayId: number, guesses: string[], hintsShown: string[] }) => api.post("/plays/guess", { dayId, guesses, hintsShown }, { headers: { Authorization: `Bearer ${token}` }}),
    })

    const existingPlayMutation = useMutation({ 
        mutationFn: ({ userId, dayId }: { userId: number, dayId: number }): Promise<any> => api.get(`/plays/find-one?userId=${userId}&dayId=${dayId}`, { headers: { Authorization: `Bearer ${token}`}}),
    })  

    const breedToGuess = results[0].data;
    const breeds = results[1].data;
    const breedNames = breedToGuess?.breeds.map(breed => breed.breedName);
    const numCorrectBreeds = breedToGuess?.breeds.length;
    const isLoading = results.some(query => query.isPending);
    const isErrored = results.find((query)=> query.isError)
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);
    const openHints = () => setShowHints(true);
    const handleCloseHint = () => setShowHints(false);
    const handleSnackbarClose = () => setSnackbarOpen(false);
    const localStorage = new LocalStorage();


    const incrementHint = async (hintName: string) => {
        if (breedToGuess && shownHints.length < breedToGuess.breeds.length) {
            if (!shownHints.includes(hintName)) {
                setShownHints([...shownHints, hintName]);
                if (mode !== "random") {
                    if (user && token) {
                        await api.post("/plays/guess", { dayId: breedToGuess.id, guesses: guessedBreeds, hintsShown: [...shownHints, hintName] }, { headers: { Authorization: `Bearer ${token}` }});
                    } else {
                        await localStorage.updateOrWriteStorage(breedToGuess.date.toString(), "shownHints", [...shownHints, hintName]);
                    }
                } 
            }
        }
    }

    const copyResultsToClipboard = () => {
        try {
            if (breedToGuess?.date){
                const textToWrite = `Muttle ${new Date().toDateString()}\nGuessed ${numCorrectGuesses}/${numCorrectBreeds} breeds correctly.\nUsed ${shownHints.length} ${shownHints.length > 1 ? "hints" : "hint"}\nhttps://muttle.adam-fox.com/`;
                navigator.clipboard.writeText(textToWrite);
                setSnackbarMessage("Copied results to clipboard");
                setSnackbarOpen(true);
            } else {
                setSnackbarMessage("Failed to copy results to clipboard");
                setSnackbarOpen(true);
            }
        } catch {
            setSnackbarMessage("Failed to copy results to clipboard");
            setSnackbarOpen(true);
        }
    }

    const buildGuessArray = (breedGuesses: Array<string>) => {
        setGuessedBreeds(breedGuesses)
        let newGuessArray = guesses;
        let correctGuesses = 0;
        breedGuesses.forEach((breed, index) => {
            if (breedNames && breedNames.includes(breed)) {
                correctGuesses += 1;
                newGuessArray[index] = 2;
            } else {
                newGuessArray[index] = 1;
            }
        })
        setGuesses(newGuessArray);
        setNumCorrectGuesses(correctGuesses);
        const breedsLeft = breedNames?.filter(breed => !(breedGuesses.includes(breed))) ?? [];
        setUnguessedBreeds(breedsLeft);
    }

    useEffect(() => {
        if (breedToGuess && breedNames) {
            if (user && mode === "daily") {
                setUnguessedBreeds(breedNames);
                existingPlayMutation.mutateAsync({ userId: user.userId, dayId: breedToGuess.id}).then(result => {
                    if (result.data) {
                        const existingPlay = result.data
                        buildGuessArray(existingPlay.guesses);
                        if (existingPlay.won === true) {
                            setGameWon(true);
                        } else if (existingPlay.won === false) {
                            setGameLost(true);
                        }
                        if (existingPlay.won === true || existingPlay.won === false) {
                            handleOpen()
                        }
                        setShownHints(existingPlay.hintsShown);
                    }
                })
            } else if (mode === "daily") {
                localStorage.readStorage(breedToGuess.date.toString()).then(async gameStatus => {
                    if (gameStatus && mode === "daily") {
                        setGuesses(gameStatus.guesses);
                        setGuessedBreeds(gameStatus.guessedBreeds)
                        setGameWon(gameStatus.gameWon);
                        setGameLost(gameStatus.gameLost);
                        setNumCorrectGuesses(gameStatus.numCorrectGuesses);
                        setShownHints(gameStatus.shownHints);
                        const breedsLeft = breedNames?.filter(breed => !(gameStatus.guessedBreeds.includes(breed))) ?? [];
                        setUnguessedBreeds(breedsLeft);
                        if (gameStatus.gameWon || gameStatus.gameLost) {
                            handleOpen()
                        }
                    } else if (!gameStatus) {
                        if (mode === "daily") {
                            await localStorage.writeStorage(breedToGuess.date.toString(), { guesses: guesses, gameWon, gameLost, numCorrectGuesses: 0, shownHints: [], guessedBreeds: guessedBreeds});
                        }
                        setUnguessedBreeds(breedNames);
                    }
                })
            } else if (mode === "random") {
                setUnguessedBreeds(breedNames);
                setGuesses(Array(8).fill(0));
                setGuessedBreeds([]);
                setNumCorrectGuesses(0);
                setShownHints([]);
                setGameWon(false);
                setGameLost(false);
            }
        }
    }, [breedToGuess])

    const handleGuess = async (guess: string) => {
        const newGuessedBreeds = [...guessedBreeds, guess];
        setGuessedBreeds(newGuessedBreeds);
        // Find the first blank box
        const nextIndex = guesses.findIndex((guess: number) => guess === GUESS_STATUS.BLANK);
        if (nextIndex === -1) return

        const isCorrect = breedToGuess?.breeds.some(breed => breed.breedName === guess);
        const newNumCorrect = isCorrect ? numCorrectGuesses + 1 : numCorrectGuesses;

        const next = [...guesses];
        next[nextIndex] = isCorrect ? GUESS_STATUS.CORRECT : GUESS_STATUS.INCORRECT;

        setGuesses(next);
        setNumCorrectGuesses(newNumCorrect);
        let newUnguessedBreeds = unguessedBreeds?.filter(breed => breed !== guess);

        let gameWon = false;
        let gameLost = false;

        if (newNumCorrect === numCorrectBreeds) {
            gameWon = true
            setGameWon(gameWon);
            handleOpen();
        } else if (!next.some(guess => guess === GUESS_STATUS.BLANK)) {
            gameLost = true
            setGameLost(gameLost);
            handleOpen();
        } 
        if (breedToGuess?.date) {
            if (mode !== "random") {
                await localStorage.writeStorage(breedToGuess.date.toString(), { guesses: next, gameWon, gameLost, numCorrectGuesses: newNumCorrect, shownHints: shownHints, guessedBreeds: newGuessedBreeds });
            }
            setUnguessedBreeds(newUnguessedBreeds);
        }
        if (user) {
            if (breedToGuess){ 
                guessMutation.mutateAsync({ dayId: breedToGuess?.id, guesses: newGuessedBreeds, hintsShown: shownHints })
            }
        }
    };

    if (isErrored) {
        return <Error errorMessage={isErrored.error.message}/>
    } else if (isLoading) {
        return <Loading/>
    } else {
        return (
            <Box className={game.gameContainer}>
                {gameWon && <Confetti/>}
                <Snackbar
                    open={snackbarOpen}
                    autoHideDuration={3000}
                    onClose={handleSnackbarClose}
                    anchorOrigin={{ vertical: "top", horizontal: "center" }}
                >
                    <Alert onClose={handleSnackbarClose} severity={snackbarMessage === "Copied results to clipboard" ? "success" : "error"} sx={{ width: "100%" }}>
                    {snackbarMessage}
                    </Alert>
                </Snackbar>
                <Box className={game.hintContainer}>
                    <Dialog 
                    className={game.hintModal} 
                    open={showHints} 
                    onClose={handleCloseHint}>
                        <Box className={game.hintDialogueBox}>
                            {unguessedBreeds.filter((breed, _)=>(!shownHints.includes(breed))).map((breed, idx) => {
                                return <Button key={idx} onClick={() => incrementHint(breed)} variant="outlined">Show Hint</Button>
                            })}
                        </Box>
                        <List>
                            {shownHints?.map((breedName, idx) => {return <ListItem key={idx}><Typography>Breed {idx + 1} origin: { breedToGuess?.breeds.find( breed => breed.breedName === unguessedBreeds.find(breed => breed === breedName))?.breedOrigin ?? "Already Correct!"}</Typography></ListItem>})}
                        </List>
                    </Dialog>
                </Box>
                <Dialog 
                    className={game.gameOverModal} 
                    open={open}
                    onClose={handleClose}>
                    <Typography>{numCorrectGuesses}/{numCorrectBreeds} breeds correct!</Typography>
                    <Typography>Used {shownHints.length} {shownHints.length === 1 ? "hint" : "hints"}</Typography>
                    <Box className={game.correctBreedsContainer}>
                        <Typography>Correct Breeds:</Typography>
                        {breedToGuess?.breeds.map((breed, idx) => {return <Box key={idx} className={game.breedItem}><Typography>{breed.breedName}</Typography><img src={breed.breedImageURL} alt={breed.breedName} className={game.breedImage}/></Box>})}
                    </Box>
                    <Button color="secondary" onClick={copyResultsToClipboard}>Share Results</Button>
                </Dialog>
                <Typography>Guesses left: {guesses.length - guessedBreeds.length}</Typography>
                <Typography>{numCorrectGuesses}/{numCorrectBreeds} Breeds Guessed</Typography>
                <Box className={game.guessesContainer}>
                    {
                        guesses ? guesses.map((guessStatus: number, idx: number) => {
                            if (guessStatus === GUESS_STATUS.BLANK) {
                                return <Box className={game.boxBlank} key={idx}/>
                            } else if (guessStatus === GUESS_STATUS.CORRECT) {
                                return <Box className={game.boxCorrect} key={idx}/>
                            } else {
                                return <Box className={game.boxIncorrect} key={idx}/>
                            }
                        }) : 
                        <></>
                    }
                </Box>
                <Box className={game.imageContainer}>
                    <img className={game.dogImage} alt="mix breed dog image" src={import.meta.env.VITE_API_URL + '/' + breedToGuess?.mixBreedImagePath}/>
                </Box>
                <Form className={game.gameForm}>
                    <Autocomplete
                        value={breeds?.find(b => b.breedName === breedGuess)?.breedName || null}
                        groupBy={(option) => (option?.label ? option.label.charAt(0).toUpperCase() : "#")}
                        options={breeds ? breeds.map((breed) => ({label: breed.breedName, imageUrl: breed.breedImageURL})).sort((a, b) => {
                            const groupA = a.label.charAt(0).toUpperCase();
                            const groupB = b.label.charAt(0).toUpperCase();

                            if (groupA !== groupB) {
                                return groupA.localeCompare(groupB);
                            }

                            return a.label.localeCompare(b.label);
                        }) : []}
                        onHighlightChange={(_, option) => {setSelectedItem(option ? option.label : null)}}
                        renderOption={(props, option) => {
                            const { key, ...otherProps } = props; 
                            
                            return (
                                <ListItem 
                                    key={key} 
                                    {...otherProps} 
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1,
                                        padding: "8px 16px",
                                    }}
                                >
                                    <Typography variant="body1">{option.label}</Typography>
                                    {(option.imageUrl && option.label === selectedItem) && <img
                                        className="breed-image"
                                        src={option.imageUrl}
                                        alt=""
                                        style={{ width: "100px", objectFit: "cover" }}
                                    />}
                                </ListItem>
                            );
                        }}
                        getOptionDisabled={(option)=> guessedBreeds.some(breedName => breedName === option.label)}
                        renderInput={(params) => (
                            <TextField
                            {...params}
                            label="Enter Breed"
                            />
                        )}
                        onChange = {(_: any, newValue: any | null) => { setBreedGuess(newValue?.label) }}
                        disabled = {gameLost || gameWon}
                        className={game.autocomplete}
                    />
                    <Button 
                        type="submit"
                        onClick={() => {
                            if (breedGuess) {
                                handleGuess(breedGuess)
                            }
                            setBreedGuess(null)
                        }} 
                        disabled={gameWon || gameLost}
                        color="secondary">
                        Submit
                    </Button>
                </Form>
                <Box className={game.hintButtonContainer}>
                    <Button className={game.hintButton} sx={{color: "white", ":hover": "none"}}  disabled={gameWon || gameLost} onClick={openHints}>
                        Hints
                    </Button>
                </Box>
                { (gameWon || gameLost) &&
                    <Box className={game.hintsButtonContainer}>
                        <Button className={game.showResultsButton} sx={{color: "white", ":hover": "none"}} onClick={() => handleOpen()}>
                            See Results
                        </Button>
                    </Box>                    
                }
            </Box>
        )
    }
}