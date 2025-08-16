<?php

namespace App\Http\Controllers;

use App\Models\Message;
use Illuminate\Http\Request;

class MessageController extends Controller
{
    public function store(Request $request) {
    $message = Message::create([
        'sender_id' => $request->sender_id,
        'receiver_id' => $request->receiver_id,
        'content' => $request->content,
    ]);

    return response()->json($message);
}

    public function sendMessage(Request $request)
{
    $request->validate([
        'sender_id' => 'required|exists:clients,id',
        'receiver_id' => 'required|exists:clients,id',
        'content' => 'required|string',
    ]);

    $message = Message::create([
        'sender_id' => $request->sender_id,
        'receiver_id' => $request->receiver_id,
        'content' => $request->content,
    ]);

    return response()->json([
        'success' => true,
        'message' => $message
    ]);
}

    public function getMessages($receiver_id, Request $request)
    {
        $sender_id = $request->input('sender_id');
        $messages = Message::where(function($q) use ($sender_id, $receiver_id) {
            $q->where('sender_id', $sender_id)->where('receiver_id', $receiver_id);
        })->orWhere(function($q) use ($sender_id, $receiver_id) {
            $q->where('sender_id', $receiver_id)->where('receiver_id', $sender_id);
        })->orderBy('created_at', 'asc')->get();

        return response()->json($messages);
    }


}
