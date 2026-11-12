<?php

namespace App\Support;

use App\Models\Service;

class ServiceData
{
    /** @return array{id:int,name:string,description:string,price:string,is_active:bool} */
    public static function make(Service $service): array
    {
        return ['id' => $service->id, 'name' => $service->name, 'description' => $service->description,
            'price' => $service->price, 'is_active' => (bool) $service->is_active];
    }
}
