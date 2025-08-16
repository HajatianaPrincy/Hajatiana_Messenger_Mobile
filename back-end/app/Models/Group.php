<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Group extends Model {
    use HasFactory;

    protected $fillable = ['name'];

    public function members() {
        return $this->belongsToMany(Client::class, 'group_member', 'group_id', 'client_id');
    }

    public function messages() {
        return $this->hasMany(GroupMessage::class);
    }
}
