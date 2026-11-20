
import { Box } from "@mui/material";
import guessContainer from "./guesscontainer.module.scss";
import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

const GUESS_STATUS = {
    BLANK: 0,
    INCORRECT: 1,
    CORRECT: 2
}

export default function GuessContainer({gameWon, gameLost, setGameLost}: {gameWon: boolean, gameLost: boolean, setGameLost: Dispatch<SetStateAction<boolean>>}) {
    
     let [guesses, setGuesses] = useState<number[]>(Array(8).fill(0))

    return (
         <Box className={guessContainer.guessesContainer}>
            {
                guesses.map((guessStatus: number, idx: number) => {
                    if (guessStatus === GUESS_STATUS.BLANK) {
                        return <Box className={guessContainer.boxBlank} key={idx}/>
                    } else if (guessStatus === GUESS_STATUS.CORRECT) {
                        return <Box className={guessContainer.boxCorrect} key={idx}/>
                    } else {
                        return <Box className={guessContainer.boxIncorrect} key={idx}/>
                    }
                })
            }
        </Box>
    )
}