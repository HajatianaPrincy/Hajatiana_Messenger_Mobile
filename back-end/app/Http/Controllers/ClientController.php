<?php

namespace App\Http\Controllers;

use App\Models\Client;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ClientController extends Controller
{

    public function login(Request $request)
    {
        $request->validate([
           'email' => 'required|email',
           'password' => 'required',
        ]);

        $client = Client::where('email', $request->email)->first();

        if (! $client || $request->password !== $client->password) {
            throw ValidationException::withMessages([
               'email' => ['Identifiants incorrects.'],
            ]);
        }

        return response()->json([
           'client' => $client,
        ]);
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|unique:clients,email',
            'password' => 'required|string|min:6',
        ]);

        $client = Client::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'], 
        ]);

        return response()->json([
            'message' => 'Inscription réussie',
            'client' => $client,
        ], 201);
    }

    public function index()
    {
        return response()->json(Client::all());
    }

    public function getClientsWithLastMessage()
    {
        $clients = Client::with('lastMessage')->get();
        return response()->json($clients);
    }

}
