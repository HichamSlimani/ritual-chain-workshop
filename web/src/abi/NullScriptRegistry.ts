// ABI for NullScriptRegistry (commit-reveal redacted-script bounty on Ritual).
// Generated from the compiled artifact; do not edit by hand.
const abi = [
    {
        "inputs":  [

                   ],
        "name":  "AlreadyCompiled",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "AlreadyExecuted",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "AlreadyRestored",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "AlreadySubmitted",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "BadAnswerLength",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "BadCutoffs",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "BadIndex",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "CannotAbandon",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "EmptyFingerprint",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "FingerprintMismatch",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "NoRestoredScripts",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "NoScript",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "NotCompiled",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "NotOwner",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "PayoutFailed",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "RegistryFull",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "RestoreClosed",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "RestoreNotFinished",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "RestoreNotOpen",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "RewardRequired",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "SubmitClosed",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "UnknownBrief",
        "type":  "error"
    },
    {
        "inputs":  [

                   ],
        "name":  "WinnerNotRestored",
        "type":  "error"
    },
    {
        "anonymous":  false,
        "inputs":  [
                       {
                           "indexed":  true,
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  false,
                           "internalType":  "uint256",
                           "name":  "restoredCount",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  false,
                           "internalType":  "bytes",
                           "name":  "verdict",
                           "type":  "bytes"
                       }
                   ],
        "name":  "BatchCompiled",
        "type":  "event"
    },
    {
        "anonymous":  false,
        "inputs":  [
                       {
                           "indexed":  true,
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  true,
                           "internalType":  "address",
                           "name":  "owner",
                           "type":  "address"
                       },
                       {
                           "indexed":  false,
                           "internalType":  "uint256",
                           "name":  "reward",
                           "type":  "uint256"
                       }
                   ],
        "name":  "BriefAbandoned",
        "type":  "event"
    },
    {
        "anonymous":  false,
        "inputs":  [
                       {
                           "indexed":  true,
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  true,
                           "internalType":  "address",
                           "name":  "owner",
                           "type":  "address"
                       },
                       {
                           "indexed":  false,
                           "internalType":  "string",
                           "name":  "title",
                           "type":  "string"
                       },
                       {
                           "indexed":  false,
                           "internalType":  "uint256",
                           "name":  "reward",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  false,
                           "internalType":  "uint64",
                           "name":  "submitCutoff",
                           "type":  "uint64"
                       },
                       {
                           "indexed":  false,
                           "internalType":  "uint64",
                           "name":  "restoreCutoff",
                           "type":  "uint64"
                       }
                   ],
        "name":  "BriefOpened",
        "type":  "event"
    },
    {
        "anonymous":  false,
        "inputs":  [
                       {
                           "indexed":  true,
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  true,
                           "internalType":  "uint256",
                           "name":  "scriptIndex",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  true,
                           "internalType":  "address",
                           "name":  "author",
                           "type":  "address"
                       },
                       {
                           "indexed":  false,
                           "internalType":  "bytes32",
                           "name":  "fingerprint",
                           "type":  "bytes32"
                       }
                   ],
        "name":  "ScriptRedacted",
        "type":  "event"
    },
    {
        "anonymous":  false,
        "inputs":  [
                       {
                           "indexed":  true,
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  true,
                           "internalType":  "uint256",
                           "name":  "scriptIndex",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  true,
                           "internalType":  "address",
                           "name":  "author",
                           "type":  "address"
                       }
                   ],
        "name":  "ScriptRestored",
        "type":  "event"
    },
    {
        "anonymous":  false,
        "inputs":  [
                       {
                           "indexed":  true,
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  true,
                           "internalType":  "uint256",
                           "name":  "winner",
                           "type":  "uint256"
                       },
                       {
                           "indexed":  true,
                           "internalType":  "address",
                           "name":  "author",
                           "type":  "address"
                       },
                       {
                           "indexed":  false,
                           "internalType":  "uint256",
                           "name":  "reward",
                           "type":  "uint256"
                       }
                   ],
        "name":  "WinnerExecuted",
        "type":  "event"
    },
    {
        "inputs":  [

                   ],
        "name":  "MAX_ANSWER_BYTES",
        "outputs":  [
                        {
                            "internalType":  "uint256",
                            "name":  "",
                            "type":  "uint256"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [

                   ],
        "name":  "MAX_SCRIPTS",
        "outputs":  [
                        {
                            "internalType":  "uint256",
                            "name":  "",
                            "type":  "uint256"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [

                   ],
        "name":  "NO_WINNER",
        "outputs":  [
                        {
                            "internalType":  "uint256",
                            "name":  "",
                            "type":  "uint256"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [

                   ],
        "name":  "RITUAL_WALLET",
        "outputs":  [
                        {
                            "internalType":  "contract IRitualWallet",
                            "name":  "",
                            "type":  "address"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       }
                   ],
        "name":  "abandonBrief",
        "outputs":  [

                    ],
        "stateMutability":  "nonpayable",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "string",
                           "name":  "answer",
                           "type":  "string"
                       },
                       {
                           "internalType":  "bytes32",
                           "name":  "salt",
                           "type":  "bytes32"
                       },
                       {
                           "internalType":  "address",
                           "name":  "author",
                           "type":  "address"
                       },
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       }
                   ],
        "name":  "computeCommitment",
        "outputs":  [
                        {
                            "internalType":  "bytes32",
                            "name":  "",
                            "type":  "bytes32"
                        }
                    ],
        "stateMutability":  "pure",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "string",
                           "name":  "title",
                           "type":  "string"
                       },
                       {
                           "internalType":  "string",
                           "name":  "rubric",
                           "type":  "string"
                       },
                       {
                           "internalType":  "uint256",
                           "name":  "submissionDeadline",
                           "type":  "uint256"
                       },
                       {
                           "internalType":  "uint256",
                           "name":  "revealDeadline",
                           "type":  "uint256"
                       }
                   ],
        "name":  "createBounty",
        "outputs":  [
                        {
                            "internalType":  "uint256",
                            "name":  "briefId",
                            "type":  "uint256"
                        }
                    ],
        "stateMutability":  "payable",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       }
                   ],
        "name":  "entryCount",
        "outputs":  [
                        {
                            "internalType":  "uint256",
                            "name":  "",
                            "type":  "uint256"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "internalType":  "address",
                           "name":  "author",
                           "type":  "address"
                       }
                   ],
        "name":  "entrySlot",
        "outputs":  [
                        {
                            "internalType":  "uint256",
                            "name":  "",
                            "type":  "uint256"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "internalType":  "uint256",
                           "name":  "winnerIndex",
                           "type":  "uint256"
                       }
                   ],
        "name":  "finalizeWinner",
        "outputs":  [

                    ],
        "stateMutability":  "nonpayable",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       }
                   ],
        "name":  "getBounty",
        "outputs":  [
                        {
                            "internalType":  "address",
                            "name":  "owner",
                            "type":  "address"
                        },
                        {
                            "internalType":  "string",
                            "name":  "title",
                            "type":  "string"
                        },
                        {
                            "internalType":  "string",
                            "name":  "rubric",
                            "type":  "string"
                        },
                        {
                            "internalType":  "uint256",
                            "name":  "reward",
                            "type":  "uint256"
                        },
                        {
                            "internalType":  "uint256",
                            "name":  "submissionDeadline",
                            "type":  "uint256"
                        },
                        {
                            "internalType":  "uint256",
                            "name":  "revealDeadline",
                            "type":  "uint256"
                        },
                        {
                            "internalType":  "bool",
                            "name":  "judged",
                            "type":  "bool"
                        },
                        {
                            "internalType":  "bool",
                            "name":  "finalized",
                            "type":  "bool"
                        },
                        {
                            "internalType":  "uint256",
                            "name":  "submissionCount",
                            "type":  "uint256"
                        },
                        {
                            "internalType":  "uint256",
                            "name":  "revealedCount",
                            "type":  "uint256"
                        },
                        {
                            "internalType":  "uint256",
                            "name":  "winnerIndex",
                            "type":  "uint256"
                        },
                        {
                            "internalType":  "bytes",
                            "name":  "aiVerdict",
                            "type":  "bytes"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "internalType":  "uint256",
                           "name":  "index",
                           "type":  "uint256"
                       }
                   ],
        "name":  "getSubmission",
        "outputs":  [
                        {
                            "internalType":  "address",
                            "name":  "author",
                            "type":  "address"
                        },
                        {
                            "internalType":  "bytes32",
                            "name":  "commitment",
                            "type":  "bytes32"
                        },
                        {
                            "internalType":  "bool",
                            "name":  "revealed",
                            "type":  "bool"
                        },
                        {
                            "internalType":  "string",
                            "name":  "answer",
                            "type":  "string"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "internalType":  "bytes",
                           "name":  "llmInput",
                           "type":  "bytes"
                       }
                   ],
        "name":  "judgeAll",
        "outputs":  [

                    ],
        "stateMutability":  "nonpayable",
        "type":  "function"
    },
    {
        "inputs":  [

                   ],
        "name":  "nextBriefId",
        "outputs":  [
                        {
                            "internalType":  "uint256",
                            "name":  "",
                            "type":  "uint256"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "internalType":  "string",
                           "name":  "answer",
                           "type":  "string"
                       },
                       {
                           "internalType":  "bytes32",
                           "name":  "salt",
                           "type":  "bytes32"
                       }
                   ],
        "name":  "revealAnswer",
        "outputs":  [

                    ],
        "stateMutability":  "nonpayable",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "internalType":  "uint256",
                           "name":  "index",
                           "type":  "uint256"
                       }
                   ],
        "name":  "scriptState",
        "outputs":  [
                        {
                            "internalType":  "enum NullScriptRegistry.ScriptState",
                            "name":  "",
                            "type":  "uint8"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       }
                   ],
        "name":  "stageOf",
        "outputs":  [
                        {
                            "internalType":  "enum NullScriptRegistry.Stage",
                            "name":  "",
                            "type":  "uint8"
                        }
                    ],
        "stateMutability":  "view",
        "type":  "function"
    },
    {
        "inputs":  [
                       {
                           "internalType":  "uint256",
                           "name":  "briefId",
                           "type":  "uint256"
                       },
                       {
                           "internalType":  "bytes32",
                           "name":  "commitment",
                           "type":  "bytes32"
                       }
                   ],
        "name":  "submitCommitment",
        "outputs":  [

                    ],
        "stateMutability":  "nonpayable",
        "type":  "function"
    }
] as const;

export default abi;

